import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { reserveCredits, reconcileReservation, getBalance } from '../src/services/credit.service';
import { requireIdempotencyKey } from '../src/middleware/idempotency.middleware';
import IdempotencyRecord from '../src/models/IdempotencyRecord';
import User from '../src/models/User';

describe('Credit Management & Idempotency', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_only_123456';
    vi.restoreAllMocks();
  });

  it('GET /api/v1/credits/balance returns 401 when unauthenticated', async () => {
    const res = await request(app).get('/api/v1/credits/balance');
    expect(res.status).toBe(401);
  });

  it('GET /api/v1/credits/transactions returns 401 when unauthenticated', async () => {
    const res = await request(app).get('/api/v1/credits/transactions');
    expect(res.status).toBe(401);
  });

  it('reserveCredits rejects zero, negative, and fractional amounts', async () => {
    await expect(reserveCredits('507f1f77bcf86cd799439011', 0, 'ref_1')).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_CREDIT_AMOUNT',
    });
    await expect(reserveCredits('507f1f77bcf86cd799439011', -2, 'ref_2')).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_CREDIT_AMOUNT',
    });
    await expect(reserveCredits('507f1f77bcf86cd799439011', 1.5, 'ref_3')).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_CREDIT_AMOUNT',
    });
  });

  it('requireIdempotencyKey rejects missing or short Idempotency-Key', async () => {
    const mw = requireIdempotencyKey('bg_remove');
    const next = vi.fn();
    await mw({ headers: {}, user: { _id: '507f1f77bcf86cd799439011' }, body: {} }, {}, next);
    expect(next.mock.calls[0][0]).toMatchObject({
      statusCode: 400,
      code: 'INVALID_IDEMPOTENCY_KEY',
    });
  });

  it('requireIdempotencyKey rejects conflicting payload for same key', async () => {
    vi.spyOn(IdempotencyRecord, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        requestHash: 'different_hash',
        status: 'COMPLETED',
      }),
    });

    const mw = requireIdempotencyKey('bg_remove');
    const next = vi.fn();
    await mw(
      {
        headers: { 'idempotency-key': '12345678-abcd-efgh' },
        user: { _id: '507f1f77bcf86cd799439011' },
        body: { imageId: 'img_1' },
      },
      {},
      next
    );
    expect(next.mock.calls[0][0]).toMatchObject({
      statusCode: 409,
      code: 'IDEMPOTENCY_CONFLICT',
    });
  });

  it('reconcileReservation rejects UNKNOWN outcome without refunding', async () => {
    await expect(
      reconcileReservation('507f1f77bcf86cd799439011', 1, 'ref_unknown', 'UNKNOWN')
    ).rejects.toMatchObject({
      statusCode: 409,
      code: 'UNKNOWN_OUTCOME',
    });
  });

  it('getBalance returns available and reservedCredits', async () => {
    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ credits: 9, reservedCredits: 1 }),
      }),
    });
    const bal = await getBalance('507f1f77bcf86cd799439011');
    expect(bal).toEqual({ credits: 9, reservedCredits: 1 });
  });
});
