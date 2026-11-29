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
  education: [
    {
      degree: 'B.Sc. Computer Science',
      institution: 'State University',
      year: '2019',
    },
  ],
  skills: ['TypeScript', 'NestJS'],
};

function mockCompletion(content: string) {
  return {
    choices: [{ message: { content } }],
  };
}

type ChatCompletionsCreateArgs = {
  messages: { role: string; content: string }[];
};

function userMessageFrom(create: jest.Mock): string {
  const calls = create.mock.calls as unknown[][];
  const args = calls[0][0] as ChatCompletionsCreateArgs;
  return args.messages[1].content;
}

describe('ResumeAiService', () => {
  let service: ResumeAiService;
  let create: jest.Mock;
  let searchCreate: jest.Mock;

  beforeEach(async () => {
    create = jest.fn();
    searchCreate = jest.fn();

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
    (
      service as unknown as {
        openai: {
          chat: { completions: { create: jest.Mock } };
          responses: { create: jest.Mock };
        };
      }
    ).openai = {
      chat: { completions: { create } },
      responses: { create: searchCreate },
    };
  });

  it('returns validated resume data for a well-formed response', async () => {
    searchCreate.mockResolvedValue({
      output_text: 'Kubernetes, Terraform, trend: cloud roles are up.',
    });
    create.mockResolvedValue(mockCompletion(JSON.stringify(validResumeData)));

    const result = await service.rewriteResume(
      'resume text',
      'job description',
    );

    expect(result.name).toBe('Jane Doe');
    expect(result.experience).toHaveLength(1);

    const userMessage = userMessageFrom(create);
    expect(userMessage).toContain(
      'MARKET TREND SIGNALS (from live web search)',
    );
    expect(userMessage).toContain(
      'Kubernetes, Terraform, trend: cloud roles are up.',
    );
  });

  it('throws when the response is missing required fields', async () => {
    searchCreate.mockResolvedValue({ output_text: 'Kubernetes, Terraform.' });
    const malformed = { ...validResumeData, experience: undefined };
    create.mockResolvedValue(mockCompletion(JSON.stringify(malformed)));

    await expect(
      service.rewriteResume('resume text', 'job description'),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('still rewrites the resume when market trend search fails', async () => {
    searchCreate.mockRejectedValue(new Error('network error'));
    create.mockResolvedValue(
      mockCompletion(
        JSON.stringify({
          ...validResumeData,
          marketTrends: { keywords: [], searchPerformed: false },
        }),
      ),
    );

    const result = await service.rewriteResume(
      'resume text',
      'job description',
    );

    expect(result.name).toBe('Jane Doe');
    expect(result.marketTrends?.searchPerformed).toBe(false);

    const userMessage = userMessageFrom(create);
    expect(userMessage).toContain('MARKET TREND SIGNALS: none available');
  });
});
