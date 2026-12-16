import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { signToken, verifyToken } from '../src/services/auth.service';

describe('Authentication API & JWT', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only_123456';
    process.env.JWT_EXPIRES_IN = '1h';
  });

  it('GET /api/v1/auth/me returns 401 when no cookie is provided', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('GET /api/v1/auth/me returns 401 when JWT is invalid', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', ['imgpxlai_token=invalid.jwt.token']);
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/auth/logout clears the auth cookie and returns 200', async () => {
    const res = await request(app).post('/api/v1/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const setCookie = res.headers['set-cookie']?.[0] || '';
    expect(setCookie).toContain('imgpxlai_token=;');
  });

  it('GET /api/v1/auth/google/callback rejects invalid OAuth state', async () => {
    const res = await request(app)
      .get('/api/v1/auth/google/callback?code=abc&state=wrong_state')
      .set('Cookie', ['imgpxlai_oauth_state=expected_state']);
    expect(res.status).toBe(302);
    expect(res.headers.location).toContain('/login?error=invalid_state');
  });

  it('signToken and verifyToken round-trip userId with HS256', () => {
    const token = signToken('507f1f77bcf86cd799439011');
    const decoded = verifyToken(token);
    expect(decoded.sub).toBe('507f1f77bcf86cd799439011');
  });

  it('POST /api/v1/auth/logout rejects untrusted cross-origin requests (CSRF)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('Origin', 'https://evil.example');
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_ORIGIN_MISMATCH');
  });

  it('POST /api/v1/auth/logout allows trusted frontend origin', async () => {
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('Origin', 'http://localhost:5173');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
