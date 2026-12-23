import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { removeBackgroundWithClearBackdrop } from '../src/integrations/clearBackdrop.integration';

describe('AI Background Removal & Editor Tools API', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only_123456';
    delete process.env.CLEARBACKDROP_API_KEY;
    delete process.env.CLEARBACKDROP_API_URL;
    vi.restoreAllMocks();
  });

  it('POST /api/v1/tools/bg-remove returns 401 when unauthenticated', async () => {
    const res = await request(app).post('/api/v1/tools/bg-remove').send({ imageId: '123' });
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/tools/bg-remove rejects untrusted CSRF origin', async () => {
    const res = await request(app)
      .post('/api/v1/tools/bg-remove')
      .set('Origin', 'https://evil.example')
      .send({ imageId: '123' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_ORIGIN_MISMATCH');
  });

  it('removeBackgroundWithClearBackdrop throws 503 when credentials are missing', async () => {
    await expect(
      removeBackgroundWithClearBackdrop('https://res.cloudinary.com/demo/image/upload/sample.jpg')
    ).rejects.toMatchObject({
      statusCode: 503,
      code: 'CLEARBACKDROP_NOT_CONFIGURED',
    });
  });
});
