import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

describe('Auth Endpoints (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    dataSource = module.get(DataSource);
  });

  afterAll(async () => {
    // Clean up test users
    await dataSource.query(
      `DELETE FROM users WHERE email LIKE '%@auth-test.example.com'`,
    );
    await app.close();
  });

  /* ─── POST /auth/register ─────────────────────────────────────────────── */

  describe('POST /auth/register', () => {
    it('should register a new user and return 201 with a JWT', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'valid@auth-test.example.com',
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
        })
        .expect(201);

      expect(res.body).toHaveProperty('access_token');
      expect(typeof res.body.access_token).toBe('string');
      expect(res.body.user).toMatchObject({
        email: 'valid@auth-test.example.com',
        firstName: 'John',
        lastName: 'Doe',
      });
      expect(res.body.user).toHaveProperty('id');
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should return 409 for a duplicate email address', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'dup@auth-test.example.com', password: 'password123' })
        .expect(201);

      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'dup@auth-test.example.com', password: 'otherpass123' })
        .expect(409);

      expect(res.body.message).toBe('Email already in use');
    });

    it('should return 400 when email is missing', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ password: 'password123' })
        .expect(400);
    });

    it('should return 400 for an invalid email format', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'not-an-email', password: 'password123' })
        .expect(400);
    });

    it('should return 400 when password is shorter than 8 characters', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'short@auth-test.example.com', password: 'short' })
        .expect(400);
    });

    it('should return 400 when password is missing', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'nopass@auth-test.example.com' })
        .expect(400);
    });

    it('should return 400 for an empty request body', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({})
        .expect(400);
    });
  });

  /* ─── POST /auth/login ────────────────────────────────────────────────── */

  describe('POST /auth/login', () => {
    const email = 'login@auth-test.example.com';
    const password = 'password123';

    beforeAll(async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, password, firstName: 'Login', lastName: 'User' });
    });

    it('should login with valid credentials and return 200 with a JWT', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(200);

      expect(res.body).toHaveProperty('access_token');
      expect(typeof res.body.access_token).toBe('string');
      expect(res.body.user).toMatchObject({
        email,
        firstName: 'Login',
        lastName: 'User',
      });
    });

    it('should return 401 for an incorrect password', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'wrongpassword' })
        .expect(401);

      expect(res.body.message).toBe('Invalid credentials');
    });

    it('should return 401 for a non-existent email', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'ghost@auth-test.example.com', password: 'password123' })
        .expect(401);

      expect(res.body.message).toBe('Invalid credentials');
    });

    it('should not reveal whether the email or password was wrong', async () => {
      const wrongPassword = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password: 'wrongpassword' })
        .expect(401);

      const wrongEmail = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'ghost@auth-test.example.com', password: 'password123' })
        .expect(401);

      expect(wrongPassword.body.message).toBe(wrongEmail.body.message);
    });

    it('should return 400 when email is missing', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ password: 'password123' })
        .expect(400);
    });

    it('should return 400 when password is missing', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email })
        .expect(400);
    });

    it('should return 400 for an empty request body', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({})
        .expect(400);
    });
  });

  /* ─── GET /auth/me ────────────────────────────────────────────────────── */

  describe('GET /auth/me', () => {
    const email = 'me@auth-test.example.com';
    const password = 'password123';
    let accessToken: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email, password, firstName: 'Me', lastName: 'User' });
      accessToken = res.body.access_token;
    });

    it('should return 200 with the sanitized user for a valid bearer token', async () => {
      const res = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body).toMatchObject({ email, firstName: 'Me', lastName: 'User' });
      expect(res.body).toHaveProperty('id');
      expect(res.body).not.toHaveProperty('password');
    });

    it('should return 401 without a bearer token', async () => {
      await request(app.getHttpServer()).get('/auth/me').expect(401);
    });

    it('should return 401 for an invalid bearer token', async () => {
      await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', 'Bearer not-a-real-token')
        .expect(401);
    });
  });
});
