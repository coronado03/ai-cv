import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { PDFParse } from 'pdf-parse';
import OpenAI from 'openai';
import PDFDocument from 'pdfkit';
import { Resume } from './resume.entity.js';
import { User } from '../users/user.entity.js';

/* ─── Types ──────────────────────────────────────────────────────────────── */

interface ContactInfo {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  location?: string;
}

interface ExperienceEntry {
  title: string;
  company: string;
  period: string;
  bullets: string[];
}

interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
}

interface ResumeData {
  name: string;
  contact: ContactInfo;
  summary?: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
}

/* ─── Service ────────────────────────────────────────────────────────────── */

@Injectable()
export class ResumeService {
  private readonly openai: OpenAI;
  private readonly model: string;

  constructor(
    @InjectRepository(Resume)
    private readonly resumeRepo: Repository<Resume>,
    private readonly config: ConfigService,
  ) {
    this.openai = new OpenAI({
      apiKey: this.config.getOrThrow<string>('OPENAI_API_KEY'),
    });
    this.model = this.config.get<string>('OPENAI_MODEL') ?? 'gpt-4o';
  }

  async submit(
    file: Express.Multer.File,
    jobDescription: string,
    user: User,
  ): Promise<Resume> {
    const parser = new PDFParse({ data: file.buffer });
    const pdfData = await parser.getText();
    const originalText = pdfData.text;

    const resume = this.resumeRepo.create({
      originalText,
      jobDescription,
      aiOutput: null,
      pdfData: null,
      user,
    });
    await this.resumeRepo.save(resume);

    const resumeData = await this.rewriteResume(originalText, jobDescription);
    const pdfBuffer = await this.generatePdf(resumeData);

    resume.aiOutput = JSON.stringify(resumeData);
    resume.pdfData = pdfBuffer.toString('base64');
    return this.resumeRepo.save(resume);
  }

  async getHistory(userId: string): Promise<Resume[]> {
    return this.resumeRepo.find({
      where: { user: { id: userId } },
      select: ['id', 'jobDescription', 'aiOutput', 'pdfData', 'createdAt'],
      order: { createdAt: 'DESC' },
    });
  }

  async deleteResume(resumeId: string, userId: string): Promise<void> {
    const result = await this.resumeRepo.delete({
      id: resumeId,
      user: { id: userId },
    });
    if (result.affected === 0) {
      throw new NotFoundException('Resume not found');
    }
  }

  async deleteAllResumes(userId: string): Promise<void> {
    await this.resumeRepo.delete({ user: { id: userId } });
  }

  /* ─── AI ────────────────────────────────────────────────────────────────── */

  private async rewriteResume(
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

      const raw = completion.choices[0].message.content ?? '{}';
      return JSON.parse(raw) as ResumeData;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new InternalServerErrorException(`OpenAI error: ${message}`);
    }
  }

  /* ─── PDF generation ────────────────────────────────────────────────────── */

  private generatePdf(data: ResumeData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 60, bottom: 60, left: 65, right: 65 },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const left = 65;
      const right = doc.page.width - 65;
      const usableWidth = right - left;

      /* Helper: section heading with underline */
      const sectionHeader = (title: string) => {
        doc.moveDown(0.8);
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#000000')
          .text(title.toUpperCase(), left, doc.y, { characterSpacing: 1.2 });
        doc.moveDown(0.15);
        doc
          .moveTo(left, doc.y)
          .lineTo(right, doc.y)
          .lineWidth(0.6)
          .stroke('#000000');
        doc.moveDown(0.4);
      };

      /* ── Name ── */
      doc
        .font('Helvetica-Bold')
        .fontSize(22)
        .fillColor('#000000')
        .text(data.name ?? 'Name', { align: 'center' });
      doc.moveDown(0.3);

      /* ── Contact row ── */
      const contactParts: string[] = [
        data.contact?.email,
        data.contact?.phone,
        data.contact?.linkedin,
        data.contact?.github,
        data.contact?.location,
      ].filter(Boolean) as string[];

      if (contactParts.length) {
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#444444')
          .text(contactParts.join('   |   '), { align: 'center', width: usableWidth });
        doc.fillColor('#000000');
      }

      doc.moveDown(0.5);
      doc
        .moveTo(left, doc.y)
        .lineTo(right, doc.y)
        .lineWidth(0.8)
        .stroke('#000000');

      /* ── Summary ── */
      if (data.summary) {
        sectionHeader('Summary');
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#111111')
          .text(data.summary, { lineGap: 2.5, width: usableWidth });
      }

      /* ── Experience ── */
      if (data.experience?.length) {
        sectionHeader('Experience');
        for (const exp of data.experience) {
          /* Company (bold) + period (right-aligned, same line) */
          const periodWidth = doc
            .font('Helvetica')
            .fontSize(9.5)
            .widthOfString(exp.period ?? '');
          const lineY = doc.y;

          doc
            .font('Helvetica-Bold')
            .fontSize(10.5)
            .fillColor('#000000')
            .text(exp.company ?? '', left, lineY, {
              width: usableWidth - periodWidth - 8,
              lineBreak: false,
            });

          doc
            .font('Helvetica')
            .fontSize(9.5)
            .fillColor('#555555')
            .text(exp.period ?? '', left, lineY, {
              width: usableWidth,
              align: 'right',
              lineBreak: false,
            });

          doc.moveDown(0.25);

          /* Title italic */
          doc
            .font('Helvetica-Oblique')
            .fontSize(10)
            .fillColor('#333333')
            .text(exp.title ?? '', { width: usableWidth });
          doc.fillColor('#000000');
          doc.moveDown(0.2);

          /* Bullets */
          for (const bullet of exp.bullets ?? []) {
            doc
              .font('Helvetica')
              .fontSize(10)
              .fillColor('#111111')
              .text(`\u2022  ${bullet}`, {
                indent: 10,
                lineGap: 1.5,
                width: usableWidth - 10,
              });
          }
          doc.moveDown(0.5);
        }
      }

      /* ── Education ── */
      if (data.education?.length) {
        sectionHeader('Education');
        for (const edu of data.education) {
          doc
            .font('Helvetica-Bold')
            .fontSize(10.5)
            .fillColor('#000000')
            .text(edu.institution ?? '', { width: usableWidth });
          doc
            .font('Helvetica')
            .fontSize(10)
            .fillColor('#333333')
            .text(`${edu.degree ?? ''}   ·   ${edu.year ?? ''}`, { width: usableWidth });
          doc.fillColor('#000000');
          doc.moveDown(0.4);
        }
      }

      /* ── Skills ── */
      if (data.skills?.length) {
        sectionHeader('Skills');
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#111111')
          .text(data.skills.join('   ·   '), {
            lineGap: 2,
            width: usableWidth,
          });
      }

      doc.end();
    });
  }
}
