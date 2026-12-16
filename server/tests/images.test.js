import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import * as cloudinaryIntegration from '../src/integrations/cloudinary.integration';
import Image from '../src/models/Image';
import { getUserImageById } from '../src/services/image.service';

describe('Image Upload & Dashboard Security', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only_123456';
    process.env.CLOUDINARY_CLOUD_NAME = 'test_cloud';
    process.env.CLOUDINARY_API_KEY = 'test_key';
    process.env.CLOUDINARY_API_SECRET = 'test_secret';
    vi.restoreAllMocks();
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

  it('getUserImageById rejects invalid MongoDB ObjectId with 400', async () => {
    await expect(getUserImageById('507f1f77bcf86cd799439011', 'not-an-id')).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_IMAGE_ID',
    });
  });

  it('getUserImageById rejects cross-user access with 403', async () => {
    vi.spyOn(Image, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        _id: '507f1f77bcf86cd799439099',
        userId: '507f1f77bcf86cd799439022',
        isDeleted: false,
      }),
    });

    await expect(
      getUserImageById('507f1f77bcf86cd799439011', '507f1f77bcf86cd799439099')
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'FORBIDDEN',
    });
  });

  it('deleteAsset handles Cloudinary cleanup errors gracefully without throwing', async () => {
    await expect(cloudinaryIntegration.deleteAsset('nonexistent_id')).resolves.toBeUndefined();
  });
});
