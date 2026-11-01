import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { InternalServerErrorException } from '@nestjs/common';
import { ResumeAiService } from './resume-ai.service.js';

const validResumeData = {
  name: 'Jane Doe',
  contact: { email: 'jane@example.com' },
  summary: 'Experienced engineer.',
  experience: [
    {
      title: 'Software Engineer',
      company: 'Acme Corp',
      period: 'Jan 2020 – Present',
      bullets: ['Built things.'],
    },
  ],
  education: [{ degree: 'B.Sc. Computer Science', institution: 'State University', year: '2019' }],
  skills: ['TypeScript', 'NestJS'],
};

function mockCompletion(content: string) {
  return {
    choices: [{ message: { content } }],
  };
}

describe('ResumeAiService', () => {
  let service: ResumeAiService;
  let create: jest.Mock;

  beforeEach(async () => {
    create = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumeAiService,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: () => 'test-api-key',
            get: () => undefined,
          },
        },
      ],
    }).compile();

    service = module.get<ResumeAiService>(ResumeAiService);
    (service as unknown as { openai: { chat: { completions: { create: jest.Mock } } } }).openai = {
      chat: { completions: { create } },
    };
  });

  it('returns validated resume data for a well-formed response', async () => {
    create.mockResolvedValue(mockCompletion(JSON.stringify(validResumeData)));

    const result = await service.rewriteResume('resume text', 'job description');

    expect(result.name).toBe('Jane Doe');
    expect(result.experience).toHaveLength(1);
  });

  it('throws when the response is missing required fields', async () => {
    const malformed = { ...validResumeData, experience: undefined };
    create.mockResolvedValue(mockCompletion(JSON.stringify(malformed)));

    await expect(service.rewriteResume('resume text', 'job description')).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});
