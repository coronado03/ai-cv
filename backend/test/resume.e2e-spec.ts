/* ─── Mocks (hoisted before imports) ──────────────────────────────────── */

jest.mock('pdf-parse', () => ({
  PDFParse: jest.fn().mockImplementation(() => ({
    getText: jest.fn().mockResolvedValue({
      text: 'John Doe\njohn@example.com\nSoftware Engineer with 5 years experience',
    }),
  })),
}));

jest.mock('openai', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: jest.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  name: 'John Doe',
                  contact: { email: 'john@example.com', phone: '+1234567890' },
                  summary:
                    'Experienced software engineer specialising in full-stack development.',
                  experience: [
                    {
                      title: 'Senior Software Engineer',
                      company: 'Acme Corp',
                      period: 'Jan 2020 – Present',
                      bullets: [
                        'Led development of microservices architecture',
                        'Improved system performance by 40%',
                      ],
                    },
                  ],
                  education: [
                    {
                      degree: 'BSc Computer Science',
                      institution: 'MIT',
                      year: '2019',
                    },
                  ],
                  skills: ['TypeScript', 'Node.js', 'React', 'PostgreSQL'],
                }),
              },
            },
          ],
        }),
      },
    },
  })),
}));

/* ─── Imports ─────────────────────────────────────────────────────────── */

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

/* ─── Helpers ─────────────────────────────────────────────────────────── */

const TEST_EMAIL = 'resume@resume-test.example.com';
const TEST_PASSWORD = 'password123';
const PDF_BUFFER = Buffer.from('%PDF-1.4 fake pdf content for testing');

async function registerAndGetToken(app: INestApplication): Promise<string> {
  const res = await request(app.getHttpServer())
    .post('/auth/register')
    .send({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
      firstName: 'Resume',
      lastName: 'Tester',
    });
  return res.body.access_token;
}

async function submitResume(
  app: INestApplication,
  token: string,
  jobDescription = 'Looking for a senior TypeScript developer.',
) {
  return request(app.getHttpServer())
    .post('/resume/submit')
    .set('Authorization', `Bearer ${token}`)
    .attach('resume', PDF_BUFFER, {
      filename: 'test.pdf',
      contentType: 'application/pdf',
    })
    .field('jobDescription', jobDescription);
}

/* ─── Tests ───────────────────────────────────────────────────────────── */

describe('Resume Endpoints (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let authToken: string;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    dataSource = module.get(DataSource);

    // Clean up any leftover test data from previous runs
    await dataSource.query(
      `DELETE FROM resumes WHERE "userId" IN (SELECT id FROM users WHERE email LIKE '%@resume-test.example.com')`,
    );
    await dataSource.query(
      `DELETE FROM users WHERE email LIKE '%@resume-test.example.com'`,
    );

    authToken = await registerAndGetToken(app);
  });

  afterAll(async () => {
    // Clean up test data
    await dataSource.query(
      `DELETE FROM resumes WHERE "userId" IN (SELECT id FROM users WHERE email LIKE '%@resume-test.example.com')`,
    );
    await dataSource.query(
      `DELETE FROM users WHERE email LIKE '%@resume-test.example.com'`,
    );
    await app.close();
  });

  /* ─── POST /resume/submit ──────────────────────────────────────────── */

  describe('POST /resume/submit', () => {
    it('should process a valid PDF submission and return the AI-optimised result', async () => {
      const res = await submitResume(app, authToken);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('aiOutput');
      expect(res.body).toHaveProperty('pdfData');
      expect(res.body).toHaveProperty('jobDescription');

      const aiOutput = JSON.parse(res.body.aiOutput);
      expect(aiOutput).toHaveProperty('name', 'John Doe');
      expect(aiOutput).toHaveProperty('skills');
      expect(aiOutput.skills).toContain('TypeScript');
    });

    it('should return 401 without an authentication token', async () => {
      await request(app.getHttpServer())
        .post('/resume/submit')
        .attach('resume', PDF_BUFFER, {
          filename: 'test.pdf',
          contentType: 'application/pdf',
        })
        .field('jobDescription', 'Some job description')
        .expect(401);
    });

    it('should return 401 with an invalid token', async () => {
      await request(app.getHttpServer())
        .post('/resume/submit')
        .set('Authorization', 'Bearer invalid.token.here')
        .attach('resume', PDF_BUFFER, {
          filename: 'test.pdf',
          contentType: 'application/pdf',
        })
        .field('jobDescription', 'Some job description')
        .expect(401);
    });

    it('should reject a non-PDF file type', async () => {
      const textBuffer = Buffer.from('This is a plain text file');

      const res = await request(app.getHttpServer())
        .post('/resume/submit')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('resume', textBuffer, {
          filename: 'resume.txt',
          contentType: 'text/plain',
        })
        .field('jobDescription', 'Some job description');

      // NestJS ParseFilePipe returns 422 by default for validation failures
      expect([400, 422]).toContain(res.status);
    });

    it('should reject a file exceeding the 5 MB limit', async () => {
      const largeBuffer = Buffer.alloc(6 * 1024 * 1024);

      const res = await request(app.getHttpServer())
        .post('/resume/submit')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('resume', largeBuffer, {
          filename: 'huge.pdf',
          contentType: 'application/pdf',
        })
        .field('jobDescription', 'Some job description');

      expect([400, 413, 422]).toContain(res.status);
    });
  });

  /* ─── GET /resume/history ──────────────────────────────────────────── */

  describe('GET /resume/history', () => {
    it('should return the authenticated user\'s submission history', async () => {
      // Ensure at least one resume exists
      await submitResume(app, authToken);

      const res = await request(app.getHttpServer())
        .get('/resume/history')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0]).toHaveProperty('id');
      expect(res.body[0]).toHaveProperty('aiOutput');
      expect(res.body[0]).toHaveProperty('createdAt');
    });

    it('should return 401 without an authentication token', async () => {
      await request(app.getHttpServer()).get('/resume/history').expect(401);
    });
  });

  /* ─── DELETE /resume/:id ───────────────────────────────────────────── */

  describe('DELETE /resume/:id', () => {
    it('should delete a resume owned by the authenticated user', async () => {
      const createRes = await submitResume(app, authToken);
      const resumeId = createRes.body.id;

      await request(app.getHttpServer())
        .delete(`/resume/${resumeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Confirm it no longer appears in history
      const historyRes = await request(app.getHttpServer())
        .get('/resume/history')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const ids = historyRes.body.map((r: { id: string }) => r.id);
      expect(ids).not.toContain(resumeId);
    });

    it('should return 404 for a non-existent resume ID', async () => {
      await request(app.getHttpServer())
        .delete('/resume/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 404 when trying to delete another user\'s resume', async () => {
      // Create a resume with the primary test user
      const createRes = await submitResume(app, authToken);
      const resumeId = createRes.body.id;

      // Register a second user
      const regRes = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'other@resume-test.example.com',
          password: 'password123',
        });
      const otherToken = regRes.body.access_token;

      // Second user should not be able to delete first user's resume
      await request(app.getHttpServer())
        .delete(`/resume/${resumeId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(404);
    });

    it('should return 401 without an authentication token', async () => {
      await request(app.getHttpServer())
        .delete('/resume/00000000-0000-0000-0000-000000000000')
        .expect(401);
    });
  });

  /* ─── DELETE /resume/history ───────────────────────────────────────── */

  describe('DELETE /resume/history', () => {
    it('should delete all resumes for the authenticated user', async () => {
      // Ensure some resumes exist
      await submitResume(app, authToken, 'Job description A');
      await submitResume(app, authToken, 'Job description B');

      await request(app.getHttpServer())
        .delete('/resume/history')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Confirm history is now empty
      const res = await request(app.getHttpServer())
        .get('/resume/history')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).toHaveLength(0);
    });

    it('should return 401 without an authentication token', async () => {
      await request(app.getHttpServer())
        .delete('/resume/history')
        .expect(401);
    });
  });
});
