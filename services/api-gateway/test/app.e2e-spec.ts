/**
 * Smoke test against the local database (run `pnpm db:setup` first).
 */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('API gateway (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect({ status: 'ok', db: 'sqlite' });
  });

  it('rejects a wrong password with a generic 401', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'ashley@sinachi.com', password: 'wrong' })
      .expect(401);
    expect((res.body as { message: string }).message).toBe(
      'Invalid email or password',
    );
  });

  it('keeps admin routes away from patients', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'ashley@sinachi.com', password: 'sinachi-demo' })
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/admin/overview')
      .set('authorization', `Bearer ${(login.body as { token: string }).token}`)
      .expect(403);
  });
});
