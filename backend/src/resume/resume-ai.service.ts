import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import OpenAI from 'openai';
import { ResumeDataDto } from './resume-data.dto.js';
import type { ResumeData } from './resume.types.js';

@Injectable()
export class ResumeAiService {
  private readonly openai: OpenAI;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.config.getOrThrow<string>('OPENAI_API_KEY'),
    });
    this.model = this.config.get<string>('OPENAI_MODEL') ?? 'gpt-4o';
  }

  async rewriteResume(
    resumeText: string,
    jobDescription: string,
  ): Promise<ResumeData> {
    const systemPrompt = `You are a professional resume writer specialising in ATS optimisation.
Rewrite the provided resume to naturally incorporate relevant keywords from the job description.
Preserve all factual information — do not invent or add experience that was not in the original.

Return ONLY a valid JSON object with this exact schema (omit optional fields if not present in the original):
{
  "name": "Full Name",
  "contact": {
    "email": "...",
    "phone": "...",
    "linkedin": "...",
    "github": "...",
    "location": "City, Country"
  },
  "summary": "One-paragraph professional summary.",
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "period": "Month Year – Month Year",
      "bullets": ["Quantified achievement.", "Another achievement."]
    }
  ],
  "education": [
    {
      "degree": "Degree Name",
      "institution": "University Name",
      "year": "Year"
    }
  ],
  "skills": ["Skill A", "Skill B", "Skill C"]
}`;

    let raw: string;
    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `JOB DESCRIPTION:\n${jobDescription}\n\nRESUME:\n${resumeText}`,
          },
        ],
      });

      raw = completion.choices[0].message.content ?? '{}';
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new InternalServerErrorException(`OpenAI error: ${message}`);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new InternalServerErrorException('OpenAI returned invalid JSON');
    }

    const dto = plainToInstance(ResumeDataDto, parsed);
    const errors = await validate(dto);
    if (errors.length > 0) {
      throw new InternalServerErrorException(
        `OpenAI response failed validation: ${errors.map((e) => e.toString()).join('; ')}`,
      );
    }

    return dto;
  }
}
