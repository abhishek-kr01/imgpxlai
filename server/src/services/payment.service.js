const mongoose = require('mongoose');
const CreditPackage = require('../models/CreditPackage');
const Payment = require('../models/Payment');
const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');
const {
  createRazorpayOrder,
  fetchRazorpayPayment,
  verifyPaymentSignature,
  verifyWebhookSignature,
} = require('../integrations/razorpay.integration');
const ApiError = require('../utils/ApiError');

const DEFAULT_PACKAGES = [
  { slug: 'starter', name: 'Starter', priceInPaise: 9900, credits: 100, isActive: true },
  { slug: 'pro', name: 'Pro', priceInPaise: 29900, credits: 500, isActive: true },
  { slug: 'business', name: 'Business', priceInPaise: 69900, credits: 1500, isActive: true },
];

async function ensureDefaultPackages() {
  const count = await CreditPackage.countDocuments();
  if (count === 0) {
    await CreditPackage.insertMany(DEFAULT_PACKAGES);
  }
}

async function listActivePackages() {
  await ensureDefaultPackages();
  return CreditPackage.find({ isActive: true }).sort({ priceInPaise: 1 }).lean();
}

async function createOrder(userId, packageSlug) {
  await ensureDefaultPackages();
  const pkg = await CreditPackage.findOne({ slug: packageSlug, isActive: true }).lean();
  if (!pkg) {
    throw new ApiError(404, 'PACKAGE_NOT_FOUND', 'Selected credit package is not available');
  }

  const receipt = `rcpt_${userId}_${Date.now()}`.slice(0, 40);
  const order = await createRazorpayOrder({
    amountInPaise: pkg.priceInPaise,
    currency: 'INR',
    receipt,
  });

  const payment = await Payment.create({
    userId,
    packageId: pkg._id,
    packageSlug: pkg.slug,
    packageName: pkg.name,
    razorpayOrderId: order.id,
    amountInPaise: pkg.priceInPaise,
    currency: 'INR',
    creditsToGrant: pkg.credits,
    status: 'CREATED',
    creditAllocated: false,
  });

  return {
    orderId: order.id,
    amountInPaise: pkg.priceInPaise,
    currency: 'INR',
    keyId: process.env.RAZORPAY_KEY_ID,
    package: {
      slug: pkg.slug,
      name: pkg.name,
      credits: pkg.credits,
    },
    paymentId: payment._id,
  };
}

async function allocateCreditsForPayment(paymentDoc, razorpayPaymentId, signature = '') {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const updatedPayment = await Payment.findOneAndUpdate(
        { _id: paymentDoc._id, creditAllocated: false },
        {
          $set: {
            status: 'CAPTURED',
            creditAllocated: true,
            razorpayPaymentId,
            razorpaySignature: signature,
            verifiedAt: new Date(),
            creditedAt: new Date(),
          },
        },
        { returnDocument: 'after', session }
      );

      if (!updatedPayment) {
        const existingUser = await User.findById(paymentDoc.userId).select('credits').session(session).lean();
        result = { alreadyAllocated: true, credits: existingUser?.credits ?? 0 };
        return;
      }

      const updatedUser = await User.findOneAndUpdate(
        { _id: paymentDoc.userId, status: 'active' },
        { $inc: { credits: paymentDoc.creditsToGrant } },
        { returnDocument: 'after', session }
      );

      if (!updatedUser) {
        throw new ApiError(409, 'USER_NOT_ACTIVE', 'Cannot allocate credits to inactive or deleted user');
      }

      await CreditTransaction.create(
        [
          {
            userId: paymentDoc.userId,
            type: 'PURCHASE',
            amount: paymentDoc.creditsToGrant,
            balanceAfter: updatedUser.credits,
            reservedAfter: updatedUser.reservedCredits || 0,
            referenceId: `payment_${updatedPayment._id}`,
            status: 'COMPLETED',
            description: `Purchased ${paymentDoc.packageName} (${paymentDoc.creditsToGrant} credits)`,
          },
        ],
        { session }
      );

      result = { alreadyAllocated: false, credits: updatedUser.credits, payment: updatedPayment };
    });
    return result;
  } finally {
    await session.endSession();
  }
}

async function verifyCheckoutPayment(userId, { razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
  if (!payment) {
    throw new ApiError(404, 'PAYMENT_NOT_FOUND', 'Payment order not found');
  }
  if (payment.userId.toString() !== userId.toString()) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have permission to verify this payment');
  }
  if (payment.creditAllocated) {
    const user = await User.findById(userId).select('credits').lean();
    return { alreadyAllocated: true, credits: user?.credits ?? 0, payment };
  }

  const isValidSig = verifyPaymentSignature({
    orderId: payment.razorpayOrderId,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });
  if (!isValidSig) {
    throw new ApiError(400, 'INVALID_PAYMENT_SIGNATURE', 'Payment signature verification failed');
  }

  const rzpPayment = await fetchRazorpayPayment(razorpay_payment_id);
  if (
    rzpPayment.status !== 'captured' ||
    rzpPayment.order_id !== payment.razorpayOrderId ||
    rzpPayment.amount !== payment.amountInPaise ||
    rzpPayment.currency !== payment.currency
  ) {
    throw new ApiError(400, 'PAYMENT_NOT_CAPTURED', 'Payment is not captured or amount/currency mismatch');
  }

  return allocateCreditsForPayment(payment, razorpay_payment_id, razorpay_signature);
}

async function handleRazorpayWebhook(rawBody, signature) {
  if (!verifyWebhookSignature(rawBody, signature)) {
    throw new ApiError(400, 'INVALID_WEBHOOK_SIGNATURE', 'Invalid Razorpay webhook signature');
  }

  const event = JSON.parse(rawBody.toString('utf8'));
  const eventType = event?.event;
  const entity = event?.payload?.payment?.entity;

  if (!entity?.order_id) {
    return { ignored: true };
  }

  const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
  if (!payment) {
    return { ignored: true, reason: 'unknown_order' };
  }

  if (eventType === 'payment.captured') {
    if (entity.amount !== payment.amountInPaise || entity.currency !== payment.currency) {
      throw new ApiError(400, 'AMOUNT_MISMATCH', 'Webhook payment amount or currency mismatch');
    }
    return allocateCreditsForPayment(payment, entity.id, signature);
  }

  if (eventType === 'payment.failed' && !payment.creditAllocated) {
    payment.status = 'FAILED';
    payment.failureReason = entity.error_description || 'Payment failed';
    await payment.save();
  }

  return { handled: true, eventType };
}

async function listPaymentHistory(userId, { page = 1, limit = 15 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 15));
  const skip = (safePage - 1) * safeLimit;

  const [payments, total] = await Promise.all([
    Payment.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    Payment.countDocuments({ userId }),
  ]);

  return {
    payments,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  };
}

module.exports = {
  listActivePackages,
  createOrder,
  allocateCreditsForPayment,
  verifyCheckoutPayment,
  handleRazorpayWebhook,
  listPaymentHistory,
};
