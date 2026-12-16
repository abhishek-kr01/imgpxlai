const express = require('express');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth.middleware');
const { requireIdempotencyKey } = require('../middleware/idempotency.middleware');
const { processBackgroundRemoval } = require('../services/bgRemove.service');
const ApiError = require('../utils/ApiError');

const router = express.Router();

const toolLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const bgRemoveSchema = z.object({
  imageId: z.string().min(1, 'imageId is required'),
});

router.post(
  '/bg-remove',
  requireAuth,
  toolLimiter,
  requireIdempotencyKey('bg_remove'),
  async (req, res, next) => {
    try {
      const parsed = bgRemoveSchema.safeParse(req.body);
      if (!parsed.success) {
        return next(new ApiError(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid request'));
      }

      const data = await processBackgroundRemoval({
        userId: req.user._id,
        imageId: parsed.data.imageId,
        idempotencyKey: req.headers['idempotency-key'],
        idempotencyRecordId: req.idempotencyRecord?._id,
      });

      return res.status(200).json({
        success: true,
        message: 'Background removed successfully',
        data,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
