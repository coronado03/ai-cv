import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PDFParse } from 'pdf-parse';
import { UserSettings } from './user-settings.entity.js';
import { User } from '../users/user.entity.js';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(UserSettings)
    private readonly settingsRepo: Repository<UserSettings>,
  ) {}

  async getSettings(userId: string): Promise<UserSettings | null> {
    return this.settingsRepo.findOne({ where: { user: { id: userId } } });
  }

  async saveDefaultResume(
    file: Express.Multer.File,
    user: User,
  ): Promise<UserSettings> {
    let defaultResumeText: string;
    try {
      const parser = new PDFParse({ data: file.buffer });
      const pdfData = await parser.getText();
      defaultResumeText = pdfData.text;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new InternalServerErrorException(
        `Failed to extract text from PDF: ${message}`,
      );
    }

    let settings = await this.settingsRepo.findOne({
      where: { user: { id: user.id } },
    });
    if (!settings) {
      settings = this.settingsRepo.create({ user });
    }

    settings.defaultResumeFileName = file.originalname;
    settings.defaultResumeText = defaultResumeText;
    settings.defaultResumePdfData = file.buffer.toString('base64');

    return this.settingsRepo.save(settings);
  }
}
