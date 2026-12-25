const mongoose = require('mongoose');
const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');
const ApiError = require('../utils/ApiError');

function validatePositiveInt(amount) {
  if (!Number.isInteger(amount) || amount <= 0 || amount > 1000) {
    throw new ApiError(400, 'INVALID_CREDIT_AMOUNT', 'Credit amount must be a positive integer');
  }
}

async function getBalance(userId) {
  const user = await User.findById(userId).select('credits reservedCredits').lean();
  if (!user) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User not found');
  }
  return {
    credits: user.credits,
    reservedCredits: user.reservedCredits || 0,
  };
}

async function recordSignupBonus(userId, amount = 10) {
  const existing = await CreditTransaction.findOne({
    userId,
    type: 'SIGNUP_BONUS',
  }).lean();
  if (existing) return existing;

  const user = await User.findById(userId).select('credits reservedCredits').lean();
  return CreditTransaction.create({
    userId,
    type: 'SIGNUP_BONUS',
    amount,
    balanceAfter: user ? user.credits : amount,
    reservedAfter: user ? user.reservedCredits || 0 : 0,
    referenceId: `signup_${userId}`,
    status: 'COMPLETED',
    description: 'Welcome bonus: 10 free credits',
  });
}

async function reserveCredits(userId, amount, referenceId, idempotencyKey = '', description = 'Image operation reservation') {
  validatePositiveInt(amount);
  if (!referenceId) {
    throw new ApiError(400, 'MISSING_REFERENCE_ID', 'Operation referenceId is required');
  }

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, credits: { $gte: amount }, status: 'active' },
        { $inc: { credits: -amount, reservedCredits: amount } },
        { returnDocument: 'after', session }
      );

      if (!updatedUser) {
        throw new ApiError(402, 'INSUFFICIENT_CREDITS', 'Insufficient credits for this operation');
      }

      const tx = await CreditTransaction.create(
        [
          {
            userId,
            type: 'RESERVATION',
            amount: -amount,
            balanceAfter: updatedUser.credits,
            reservedAfter: updatedUser.reservedCredits,
            referenceId,
            idempotencyKey,
            status: 'PENDING',
            description,
          },
        ],
        { session }
      );

      result = {
        credits: updatedUser.credits,
        reservedCredits: updatedUser.reservedCredits,
        transaction: tx[0],
      };
    });
    return result;
  } finally {
    await session.endSession();
  }
}

async function finalizeReservation(userId, amount, referenceId, description = 'Image operation completed') {
  validatePositiveInt(amount);

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const reservationTx = await CreditTransaction.findOneAndUpdate(
        { userId, referenceId, type: 'RESERVATION', status: 'PENDING' },
        { $set: { status: 'COMPLETED' } },
        { returnDocument: 'after', session }
      );

      if (!reservationTx) {
        throw new ApiError(409, 'INVALID_RESERVATION_STATE', 'Pending reservation not found or already finalized/released');
      }

      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, reservedCredits: { $gte: amount } },
        { $inc: { reservedCredits: -amount, totalImagesProcessed: 1 } },
        { returnDocument: 'after', session }
      );

      if (!updatedUser) {
        throw new ApiError(409, 'RESERVED_BALANCE_MISMATCH', 'Reserved credit balance mismatch');
      }

      const tx = await CreditTransaction.create(
        [
          {
            userId,
            type: 'FINALIZATION',
            amount: 0,
            balanceAfter: updatedUser.credits,
            reservedAfter: updatedUser.reservedCredits,
            referenceId,
            status: 'COMPLETED',
            description,
          },
        ],
        { session }
      );

      result = {
        credits: updatedUser.credits,
        reservedCredits: updatedUser.reservedCredits,
        transaction: tx[0],
      };
    });
    return result;
  } finally {
    await session.endSession();
  }
}

async function releaseReservation(userId, amount, referenceId, description = 'Image operation failed — credit refunded') {
  validatePositiveInt(amount);

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const reservationTx = await CreditTransaction.findOneAndUpdate(
        { userId, referenceId, type: 'RESERVATION', status: 'PENDING' },
        { $set: { status: 'RELEASED' } },
        { returnDocument: 'after', session }
      );

      if (!reservationTx) {
        throw new ApiError(409, 'INVALID_RESERVATION_STATE', 'Pending reservation not found or already finalized/released');
      }

      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, reservedCredits: { $gte: amount } },
        { $inc: { credits: amount, reservedCredits: -amount } },
        { returnDocument: 'after', session }
      );

      if (!updatedUser) {
        throw new ApiError(409, 'RESERVED_BALANCE_MISMATCH', 'Reserved credit balance mismatch');
      }

      const tx = await CreditTransaction.create(
        [
          {
            userId,
            type: 'RELEASE',
            amount,
            balanceAfter: updatedUser.credits,
            reservedAfter: updatedUser.reservedCredits,
            referenceId,
            status: 'COMPLETED',
            description,
          },
        ],
        { session }
      );

      result = {
        credits: updatedUser.credits,
        reservedCredits: updatedUser.reservedCredits,
        transaction: tx[0],
      };
    });
    return result;
  } finally {
    await session.endSession();
  }
}

async function listTransactions(userId, { page = 1, limit = 20 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const [transactions, total] = await Promise.all([
    CreditTransaction.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    CreditTransaction.countDocuments({ userId }),
  ]);

  return {
    transactions,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  };
}

async function findStaleReservations(olderThanMs = 5 * 60 * 1000) {
  const cutoff = new Date(Date.now() - olderThanMs);
  return CreditTransaction.find({
    type: 'RESERVATION',
    status: 'PENDING',
    createdAt: { $lt: cutoff },
  }).lean();
}

async function reconcileReservation(userId, amount, referenceId, outcome) {
  if (outcome === 'COMPLETED') {
    return finalizeReservation(userId, amount, referenceId, 'Reconciled completed operation');
  }
  if (outcome === 'FAILED') {
    return releaseReservation(userId, amount, referenceId, 'Reconciled failed operation — credit refunded');
  }
  throw new ApiError(409, 'UNKNOWN_OUTCOME', 'Cannot reconcile reservation with unknown provider outcome');
}

module.exports = {
  getBalance,
  recordSignupBonus,
  reserveCredits,
  finalizeReservation,
  releaseReservation,
  listTransactions,
  findStaleReservations,
  reconcileReservation,
};
