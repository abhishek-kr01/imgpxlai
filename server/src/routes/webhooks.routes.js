const express = require('express');
const { handleRazorpayWebhook } = require('../services/payment.service');

const router = express.Router();

router.post('/razorpay', async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const result = await handleRazorpayWebhook(req.body, signature);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
