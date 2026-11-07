import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';

import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { PrismaService } from '../src/database/prisma.service.js';

describe('Users E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken: string;
  let userId: string;

  const testEmail = `users-me-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}@example.com`;
  const testPassword = 'Password123!';

  beforeAll(async () => {
    // Throttling bypassed for determinism; see security.e2e-spec.ts.
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();

    configureApp(app);

    await app.init();

    prisma = app.get(PrismaService);

    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: testEmail,
        password: testPassword,
        firstName: 'Me',
        lastName: 'Tester',
      })
      .expect(201);

    userId = response.body.data.user.id as string;
    accessToken = response.body.data.accessToken as string;
  });

  afterAll(async () => {
    await prisma.user
      .deleteMany({ where: { email: testEmail } })
      .catch(() => undefined);
    await app.close();
  });

  it('returns the current user without sensitive fields', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      id: userId,
      email: testEmail,
      firstName: 'Me',
      lastName: 'Tester',
      isActive: true,
      emailVerifiedAt: null,
    });
    expect(response.body.data).toHaveProperty('createdAt');
    expect(response.body.data).toHaveProperty('updatedAt');
    expect(response.body.data).not.toHaveProperty('passwordHash');
    expect(response.body.data).not.toHaveProperty('defaultCurrency');
  });

  it('rejects a missing access token', async () => {
    await request(app.getHttpServer()).get('/api/v1/users/me').expect(401);
  });

  it('rejects a garbage access token', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', 'Bearer not-a-token')
      .expect(401);
  });

  it('updates the current user’s names and persists them', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ firstName: 'Updated', lastName: 'Name' })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      id: userId,
      email: testEmail,
      firstName: 'Updated',
      lastName: 'Name',
      isActive: true,
    });
    expect(response.body.data).not.toHaveProperty('passwordHash');
    expect(response.body.data).not.toHaveProperty('defaultCurrency');

    const persisted = await prisma.user.findUnique({ where: { id: userId } });
    expect(persisted?.firstName).toBe('Updated');
    expect(persisted?.lastName).toBe('Name');

    const me = await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(me.body.data).toMatchObject({
      firstName: 'Updated',
      lastName: 'Name',
    });
  });

  it('rejects a profile update without an access token', async () => {
    await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .send({ firstName: 'No', lastName: 'Token' })
      .expect(401);
  });

  it('rejects whitespace-only names with a validation error', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ firstName: '   ', lastName: 'Name' })
      .expect(400);

    expect(response.body.message).toBe('Validation failed');
    expect(response.body.errors).toBeDefined();
  });

  it('rejects read-only fields in the update body', async () => {
    await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        firstName: 'Updated',
        lastName: 'Name',
        email: 'attacker@example.com',
        isActive: false,
      })
      .expect(400);
  });

  it('rejects a deactivated user', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });

    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(401);
  });
});
