import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import User from '../src/models/User';
import CreditTransaction from '../src/models/CreditTransaction';
import IdempotencyRecord from '../src/models/IdempotencyRecord';
import {
  reserveCredits,
  finalizeReservation,
  releaseReservation,
} from '../src/services/credit.service';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const TEST_DB_NAME = 'imgpxlai_credit_test';
const hasMongoUri = Boolean(process.env.MONGODB_URI);

describe.skipIf(!hasMongoUri)('Real MongoDB Credit Integration Tests', () => {
  const createdUserIds = [];

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: TEST_DB_NAME });
    expect(mongoose.connection.name).toBe(TEST_DB_NAME);
  });

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await Promise.all([
        User.deleteMany({ _id: { $in: createdUserIds } }),
        CreditTransaction.deleteMany({ userId: { $in: createdUserIds } }),
        IdempotencyRecord.deleteMany({ userId: { $in: createdUserIds } }),
      ]);
    }
    await mongoose.connection.close();
  });

  it('prevents concurrent overdraw when only 1 credit is available', async () => {
    const user = await User.create({
      googleId: `test_conc_${Date.now()}`,
      email: `conc_${Date.now()}@test.local`,
      name: 'Concurrency Test User',
      credits: 1,
      reservedCredits: 0,
    });
    createdUserIds.push(user._id);

    const [r1, r2] = await Promise.allSettled([
      reserveCredits(user._id, 1, `ref_a_${Date.now()}`, '', 'Concurrent A'),
      reserveCredits(user._id, 1, `ref_b_${Date.now()}`, '', 'Concurrent B'),
    ]);

    const fulfilled = [r1, r2].filter((r) => r.status === 'fulfilled');
    const rejected = [r1, r2].filter((r) => r.status === 'rejected');

    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);
    expect(rejected[0].reason.code).toBe('INSUFFICIENT_CREDITS');

    const fresh = await User.findById(user._id).lean();
    expect(fresh.credits).toBe(0);
    expect(fresh.reservedCredits).toBe(1);
  });

  it('supports reservation, finalization, release, and prevents duplicate transitions', async () => {
    const user = await User.create({
      googleId: `test_life_${Date.now()}`,
      email: `life_${Date.now()}@test.local`,
      name: 'Lifecycle Test User',
      credits: 2,
      reservedCredits: 0,
    });
    createdUserIds.push(user._id);

    const ref1 = `ref_fin_${Date.now()}`;
    await reserveCredits(user._id, 1, ref1);
    await finalizeReservation(user._id, 1, ref1);

    await expect(finalizeReservation(user._id, 1, ref1)).rejects.toMatchObject({
      code: 'INVALID_RESERVATION_STATE',
    });
    await expect(releaseReservation(user._id, 1, ref1)).rejects.toMatchObject({
      code: 'INVALID_RESERVATION_STATE',
    });

    const ref2 = `ref_rel_${Date.now()}`;
    await reserveCredits(user._id, 1, ref2);
    await releaseReservation(user._id, 1, ref2);

    const fresh = await User.findById(user._id).lean();
    expect(fresh.credits).toBe(1);
    expect(fresh.reservedCredits).toBe(0);
    expect(fresh.totalImagesProcessed).toBe(1);
  });
});
