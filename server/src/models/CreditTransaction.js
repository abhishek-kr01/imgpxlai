const mongoose = require('mongoose');

const creditTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['SIGNUP_BONUS', 'PURCHASE', 'RESERVATION', 'FINALIZATION', 'RELEASE', 'REFUND'],
    },
    amount: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    reservedAfter: {
      type: Number,
      default: 0,
      min: 0,
    },
    referenceId: {
      type: String,
      default: '',
      index: true,
    },
    idempotencyKey: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      required: true,
      enum: ['PENDING', 'COMPLETED', 'RELEASED'],
      default: 'COMPLETED',
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

creditTransactionSchema.index({ userId: 1, createdAt: -1 });
creditTransactionSchema.index(
  { userId: 1, referenceId: 1, type: 1 },
  { unique: true, partialFilterExpression: { referenceId: { $gt: '' } } }
);

module.exports =
  mongoose.models.CreditTransaction ||
  mongoose.model('CreditTransaction', creditTransactionSchema);
