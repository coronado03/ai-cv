import {
  Controller,
  Post,
  Get,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { SettingsService } from './settings.service.js';

@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  async getSettings(@Request() req: { user: { id: string } }) {
    const settings = await this.settingsService.getSettings(req.user.id);
    return {
      defaultResumeFileName: settings?.defaultResumeFileName ?? null,
      updatedAt: settings?.updatedAt ?? null,
    };
  }

  @Post('resume')
  @UseInterceptors(FileInterceptor('resume', { storage: memoryStorage() }))
  async saveDefaultResume(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: 'application/pdf' }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Request() req: { user: { id: string; email: string } },
  ) {
    const settings = await this.settingsService.saveDefaultResume(
      file,
      req.user as never,
    );
    return {
      defaultResumeFileName: settings.defaultResumeFileName,
      updatedAt: settings.updatedAt,
    };
  }
}
