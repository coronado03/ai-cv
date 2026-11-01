import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PDFParse } from 'pdf-parse';
import { Resume } from './resume.entity.js';
import { User } from '../users/user.entity.js';
import { ResumeAiService } from './resume-ai.service.js';
import { ResumePdfService } from './resume-pdf.service.js';

@Injectable()
export class ResumeService {
  constructor(
    @InjectRepository(Resume)
    private readonly resumeRepo: Repository<Resume>,
    private readonly resumeAi: ResumeAiService,
    private readonly resumePdf: ResumePdfService,
  ) {}

  async submit(
    file: Express.Multer.File,
    jobDescription: string,
    user: User,
  ): Promise<Resume> {
    let originalText: string;
    try {
      const parser = new PDFParse({ data: file.buffer });
      const pdfData = await parser.getText();
      originalText = pdfData.text;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new InternalServerErrorException(`Failed to extract text from PDF: ${message}`);
    }

    const resume = this.resumeRepo.create({
      originalText,
      jobDescription,
      aiOutput: null,
      pdfData: null,
      user,
    });
    await this.resumeRepo.save(resume);

    const resumeData = await this.resumeAi.rewriteResume(originalText, jobDescription);

    let pdfBuffer: Buffer;
    try {
      pdfBuffer = await this.resumePdf.generatePdf(resumeData);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new InternalServerErrorException(`Failed to generate PDF: ${message}`);
    }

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
}
