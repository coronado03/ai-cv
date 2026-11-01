import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Resume } from './resume.entity.js';
import { ResumeService } from './resume.service.js';
import { ResumeAiService } from './resume-ai.service.js';
import { ResumePdfService } from './resume-pdf.service.js';
import { ResumeController } from './resume.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Resume])],
  providers: [ResumeService, ResumeAiService, ResumePdfService],
  controllers: [ResumeController],
})
export class ResumeModule {}
