const express = require('express');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth.middleware');
const {
  listActivePackages,
  createOrder,
  verifyCheckoutPayment,
  listPaymentHistory,
} = require('../services/payment.service');
const ApiError = require('../utils/ApiError');

const router = express.Router();

const createOrderSchema = z.object({
  packageSlug: z.enum(['starter', 'pro', 'business']),
});

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

router.get('/packages', async (req, res, next) => {
  try {
    const packages = await listActivePackages();
    return res.status(200).json({ success: true, message: 'Credit packages retrieved', data: { packages } });
  } catch (err) {
    return next(err);
  }
});

router.post('/create-order', requireAuth, async (req, res, next) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new ApiError(400, 'VALIDATION_ERROR', 'Invalid credit package selected'));
    }
    const order = await createOrder(req.user._id, parsed.data.packageSlug);
    return res.status(201).json({ success: true, message: 'Razorpay order created', data: order });
  } catch (err) {
    return next(err);
  }
});

router.post('/verify', requireAuth, async (req, res, next) => {
  try {
    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new ApiError(400, 'VALIDATION_ERROR', 'Missing payment verification fields'));
    }
    const result = await verifyCheckoutPayment(req.user._id, parsed.data);
    return res.status(200).json({ success: true, message: 'Payment verified and credits allocated', data: result });
  } catch (err) {
    return next(err);
  }
});

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const result = await listPaymentHistory(req.user._id, {
      page: req.query.page,
      limit: req.query.limit,
    });
    return res.status(200).json({ success: true, message: 'Payment history retrieved', data: result });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
