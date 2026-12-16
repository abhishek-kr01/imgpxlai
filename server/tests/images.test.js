import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('Image Upload & Dashboard Security', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only_123456';
  });

  it('POST /api/v1/images/upload returns 401 when unauthenticated', async () => {
    const res = await request(app).post('/api/v1/images/upload');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/images/upload rejects untrusted CSRF origin', async () => {
    const res = await request(app)
      .post('/api/v1/images/upload')
      .set('Origin', 'https://untrusted.example');
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_ORIGIN_MISMATCH');
  });

  it('GET /api/v1/images returns 401 when unauthenticated', async () => {
    const res = await request(app).get('/api/v1/images');
    expect(res.status).toBe(401);
  });

  it('GET /api/v1/dashboard returns 401 when unauthenticated', async () => {
    const res = await request(app).get('/api/v1/dashboard');
    expect(res.status).toBe(401);
  });
});
