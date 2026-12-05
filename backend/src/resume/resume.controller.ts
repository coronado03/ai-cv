import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
  Request,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ResumeService } from './resume.service.js';

@Controller('resume')
@UseGuards(JwtAuthGuard)
export class ResumeController {
  constructor(private readonly resumeService: ResumeService) {}

  @Post('submit')
  // Current version of the app: uploaded PDFs are kept in memory only (not persisted to disk/object storage) and discarded after this request is processed.
  @UseInterceptors(FileInterceptor('resume', { storage: memoryStorage() }))
  submit(
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: 'application/pdf' }),
        ],
      }),
    )
    file: Express.Multer.File | undefined,
    @Body('jobDescription') jobDescription: string,
    @Request() req: { user: { id: string; email: string } },
  ) {
    return this.resumeService.submit(file, jobDescription, req.user as never);
  }

  @Get('history')
  getHistory(@Request() req: { user: { id: string } }) {
    return this.resumeService.getHistory(req.user.id);
  }

  @Delete('history')
  deleteAllResumes(@Request() req: { user: { id: string } }) {
    return this.resumeService.deleteAllResumes(req.user.id);
  }

  @Delete(':id')
  deleteResume(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
  ) {
    return this.resumeService.deleteResume(id, req.user.id);
  }
}
