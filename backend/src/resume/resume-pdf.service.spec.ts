import { ResumePdfService } from './resume-pdf.service.js';
import type { ResumeData } from './resume.types.js';

describe('ResumePdfService', () => {
  it('generates a non-empty PDF buffer for minimal resume data', async () => {
    const service = new ResumePdfService();
    const data: ResumeData = {
      name: 'Jane Doe',
      contact: { email: 'jane@example.com' },
      experience: [],
      education: [],
      skills: [],
    };

    const buffer = await service.generatePdf(data);

    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(0);
  });
});
