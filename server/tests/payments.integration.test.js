import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import User from '../src/models/User';
import CreditPackage from '../src/models/CreditPackage';
import Payment from '../src/models/Payment';
import CreditTransaction from '../src/models/CreditTransaction';
import { allocateCreditsForPayment } from '../src/services/payment.service';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const TEST_DB_NAME = 'imgpxlai_credit_test';
const hasMongoUri = Boolean(process.env.MONGODB_URI);

describe.skipIf(!hasMongoUri)('Real MongoDB Payment Idempotency & Concurrency Tests', () => {
  const createdUserIds = [];
  const createdPaymentIds = [];
  let pkgId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: TEST_DB_NAME });
    expect(mongoose.connection.name).toBe(TEST_DB_NAME);
    const pkg = await CreditPackage.findOneAndUpdate(
      { slug: 'starter' },
      { $setOnInsert: { slug: 'starter', name: 'Starter', priceInPaise: 9900, credits: 100, isActive: true } },
      { upsert: true, returnDocument: 'after' }
    );
    pkgId = pkg._id;
  });

  afterAll(async () => {
    if (createdUserIds.length > 0) {
      await Promise.all([
        User.deleteMany({ _id: { $in: createdUserIds } }),
        Payment.deleteMany({ _id: { $in: createdPaymentIds } }),
        CreditTransaction.deleteMany({ userId: { $in: createdUserIds } }),
      ]);
    }
    await mongoose.connection.close();
  });

  it('allocates credits exactly once under concurrent verify + webhook calls', async () => {
    const user = await User.create({
      googleId: `test_pay_${Date.now()}`,
      email: `pay_${Date.now()}@test.local`,
      name: 'Payment Concurrency User',
      credits: 10,
      reservedCredits: 0,
    });
    createdUserIds.push(user._id);

    const payment = await Payment.create({
      userId: user._id,
      packageId: pkgId,
      packageSlug: 'starter',
      packageName: 'Starter',
      razorpayOrderId: `order_conc_${Date.now()}`,
      amountInPaise: 9900,
      currency: 'INR',
      creditsToGrant: 100,
      status: 'CREATED',
      creditAllocated: false,
    });
    createdPaymentIds.push(payment._id);

    const [r1, r2] = await Promise.all([
      allocateCreditsForPayment(payment, `pay_conc_${Date.now()}`, 'sig_1'),
      allocateCreditsForPayment(payment, `pay_conc_${Date.now()}`, 'sig_2'),
    ]);

    const allocatedCount = [r1, r2].filter((r) => !r.alreadyAllocated).length;
    expect(allocatedCount).toBe(1);

    const freshUser = await User.findById(user._id).lean();
    expect(freshUser.credits).toBe(110);

    const txCount = await CreditTransaction.countDocuments({ userId: user._id, type: 'PURCHASE' });
    expect(txCount).toBe(1);
  });
});
