const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CreditPackage',
      required: true,
    },
    packageSlug: {
      type: String,
      required: true,
    },
    packageName: {
      type: String,
      required: true,
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      unique: true,
      sparse: true,
    },
    razorpaySignature: {
      type: String,
      default: '',
    },
    amountInPaise: {
      type: Number,
      required: true,
      min: 100,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
    },
    creditsToGrant: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      required: true,
      enum: ['CREATED', 'CAPTURED', 'FAILED'],
      default: 'CREATED',
    },
    creditAllocated: {
      type: Boolean,
      required: true,
      default: false,
    },
    failureReason: {
      type: String,
      default: '',
    },
    verifiedAt: {
      type: Date,
    },
    creditedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

paymentSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
