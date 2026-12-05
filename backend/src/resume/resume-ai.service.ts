import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import OpenAI from 'openai';
import { ResumeDataDto } from './resume-data.dto.js';
import type { ResumeData } from './resume.types.js';

@Injectable()
export class ResumeAiService {
  private readonly logger = new Logger(ResumeAiService.name);
  private readonly openai: OpenAI;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.config.getOrThrow<string>('OPENAI_API_KEY'),
    });
    this.model = this.config.get<string>('OPENAI_MODEL') ?? 'gpt-4o';
  }

  private async findMarketTrends(
    jobDescription: string,
  ): Promise<string | null> {
    try {
      const response = await this.openai.responses.create({
        model: this.model,
        tools: [{ type: 'web_search', search_context_size: 'low' }],
        input: `Using live web search, identify 8-12 current in-demand skills, tools, and ATS keywords for the following job description/role. Also note any notable hiring-market trend in one sentence.\n\nJOB DESCRIPTION:\n${jobDescription}`,
      });

      const text = response.output_text?.trim();
      return text && text.length > 0 ? text : null;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.warn(
        `Market trend search failed, continuing without it: ${message}`,
      );
      return null;
    }
  }

  async rewriteResume(
    resumeText: string,
    jobDescription: string,
  ): Promise<ResumeData> {
    const trendFindings = await this.findMarketTrends(jobDescription);

    const systemPrompt = `You are a professional resume writer specialising in ATS optimisation.
Rewrite the provided resume to naturally incorporate relevant keywords from the job description and, where truthful, from the market trend signals provided.
Preserve all factual information — do not invent or add experience that was not in the original. In particular, you MUST carry over every language skill and every course/certification listed in the original resume into the "languages" and "courses" fields respectively — never drop these sections even though they are optional in the schema.

Follow these ATS formatting rules, and self-check your output against them:
1. Use exactly these section headers, spelled out in full: Summary, Experience, Education, Skills. No abbreviations, icons, or emoji in headers.
2. Use a single consistent date format across all experience/education entries: "Month YYYY – Month YYYY" or "Month YYYY – Present".
3. Use only plain hyphen-style bullets; no decorative or exotic unicode (➤, ✔, ★, emoji) anywhere in bullets, headers, or skill names.
4. Do not describe or rely on tables, columns, images, charts, or other graphics-dependent content — everything must be expressible as plain linear text.
5. Keep contact info as discrete plain-text fields only.
6. Where a skill has both an abbreviation and a commonly-searched spelled-out form (e.g. "Machine Learning (ML)", "Continuous Integration/Continuous Deployment (CI/CD)"), prefer including the spelled-out form with the abbreviation in parentheses.
7. Keep each experience entry's fields in the order title, company, period, bullets.
8. Use flat bullet lists only — no nested/sub-bullets.

After rewriting, honestly evaluate your own output against the rules above and populate "atsReport" and "marketTrends" in the JSON exactly as specified below. If a rule could not be fully satisfied given the original resume content, set "passed": false and briefly explain why in "detail". If no market trend signals were supplied below, set "marketTrends.searchPerformed" to false and "marketTrends.keywords" to an empty array.

Return ONLY a valid JSON object with this exact schema (omit optional fields, and the entire "languages" or "courses" arrays, only if that information is genuinely absent from the original resume):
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
      "year": "Year (OMIT this field entirely if the original resume does not state a year/date for this entry — never invent one or write placeholder text like 'Year')"
    }
  ],
  "skills": ["Skill A", "Skill B", "Skill C"],
  "languages": [
    { "language": "Language name", "proficiency": "e.g. Native, Fluent, B2 (omit if not stated in the original)" }
  ],
  "courses": [
    { "name": "Course/certification name", "issuer": "Issuing organization (omit if not stated)", "year": "Year (omit if not stated)" }
  ],
  "atsReport": {
    "checks": [
      { "rule": "Short rule name", "passed": true, "detail": "Optional short note" }
    ],
    "flaggedIssues": ["Short description of any issue that could not be resolved"],
    "matchedKeywords": ["Keywords from the job description/trend signals found in the final resume"]
  },
  "marketTrends": {
    "keywords": ["In-demand skill or keyword found via search"],
    "summary": "One or two sentence synthesis of what was found",
    "searchPerformed": true
  }
}`;

    const trendSection = trendFindings
      ? `MARKET TREND SIGNALS (from live web search):\n${trendFindings}`
      : 'MARKET TREND SIGNALS: none available (live search failed or returned nothing useful) — proceed using your own knowledge.';

    let raw: string;
    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `JOB DESCRIPTION:\n${jobDescription}\n\n${trendSection}\n\nRESUME:\n${resumeText}`,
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
