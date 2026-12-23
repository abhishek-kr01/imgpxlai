import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { removeBackgroundWithClearBackdrop } from '../src/integrations/clearBackdrop.integration';
import { buildFilterTransformation } from '../src/services/tools.service';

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

  it('POST /api/v1/tools/resize, /compress, /filter, /convert return 401 when unauthenticated', async () => {
    for (const ep of ['/resize', '/compress', '/filter', '/convert']) {
      const res = await request(app).post(`/api/v1/tools${ep}`).send({ imageId: '123' });
      expect(res.status).toBe(401);
    }
  });

  it('POST /api/v1/tools/resize rejects untrusted CSRF origin', async () => {
    const res = await request(app)
      .post('/api/v1/tools/resize')
      .set('Origin', 'https://evil.example')
      .send({ imageId: '123', width: 800, height: 600 });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_ORIGIN_MISMATCH');
  });

  it('buildFilterTransformation maps presets and adjustments deterministically', () => {
    const t = buildFilterTransformation({
      preset: 'sepia',
      brightness: 20,
      contrast: -10,
      saturation: 0,
      blur: 100,
      sharpen: 0,
    });
    expect(t).toEqual([
      { effect: 'sepia' },
      { effect: 'brightness:20' },
      { effect: 'contrast:-10' },
      { effect: 'blur:100' },
    ]);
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
