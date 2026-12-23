import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import Image from '../src/models/Image';
import { deleteUserImage } from '../src/services/image.service';

describe('Image History, Deletion & Account Settings', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only_123456';
    vi.restoreAllMocks();
  });

  it('GET /api/v1/images/history returns 401 when unauthenticated', async () => {
    const res = await request(app).get('/api/v1/images/history');
    expect(res.status).toBe(401);
  });

  it('DELETE /api/v1/images/:imageId returns 401 when unauthenticated', async () => {
    const res = await request(app).delete('/api/v1/images/507f1f77bcf86cd799439011');
    expect(res.status).toBe(401);
  });

  it('PATCH /api/v1/users/profile returns 401 when unauthenticated', async () => {
    const res = await request(app).patch('/api/v1/users/profile').send({ name: 'Test' });
    expect(res.status).toBe(401);
  });

  it('DELETE /api/v1/users/account rejects untrusted CSRF origin', async () => {
    const res = await request(app)
      .delete('/api/v1/users/account')
      .set('Origin', 'https://evil.example')
      .send({ confirmation: 'DELETE' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_ORIGIN_MISMATCH');
  });

  it('deleteUserImage rejects cross-user deletion with 403', async () => {
    vi.spyOn(Image, 'findOne').mockResolvedValue({
      _id: '507f1f77bcf86cd799439099',
      userId: '507f1f77bcf86cd799439022',
      isDeleted: false,
    });

    await expect(
      deleteUserImage('507f1f77bcf86cd799439011', '507f1f77bcf86cd799439099')
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'FORBIDDEN',
    });
  });
});
