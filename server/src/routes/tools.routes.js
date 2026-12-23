const express = require('express');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth.middleware');
const { requireIdempotencyKey } = require('../middleware/idempotency.middleware');
const { processBackgroundRemoval } = require('../services/bgRemove.service');
const { executeCloudinaryTool, buildFilterTransformation } = require('../services/tools.service');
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

const resizeSchema = z.object({
  imageId: z.string().min(1, 'imageId is required'),
  width: z.number().int().min(1).max(8000),
  height: z.number().int().min(1).max(8000),
  maintainAspectRatio: z.boolean().optional().default(true),
});

const compressSchema = z.object({
  imageId: z.string().min(1, 'imageId is required'),
  quality: z.number().int().min(10).max(100),
});

const filterSchema = z.object({
  imageId: z.string().min(1, 'imageId is required'),
  preset: z.enum(['original', 'grayscale', 'sepia', 'vintage', 'bw']).optional().default('original'),
  brightness: z.number().int().min(-100).max(100).optional().default(0),
  contrast: z.number().int().min(-100).max(100).optional().default(0),
  saturation: z.number().int().min(-100).max(100).optional().default(0),
  blur: z.number().int().min(0).max(2000).optional().default(0),
  sharpen: z.number().int().min(0).max(2000).optional().default(0),
});

const convertSchema = z.object({
  imageId: z.string().min(1, 'imageId is required'),
  targetFormat: z.enum(['jpg', 'png', 'webp', 'avif']),
});

function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(new ApiError(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid request'));
    }
    req.validatedBody = parsed.data;
    return next();
  };
}

router.post(
  '/bg-remove',
  requireAuth,
  toolLimiter,
  requireIdempotencyKey('bg_remove'),
  validateBody(bgRemoveSchema),
  async (req, res, next) => {
    try {
      const data = await processBackgroundRemoval({
        userId: req.user._id,
        imageId: req.validatedBody.imageId,
        idempotencyKey: req.headers['idempotency-key'],
        idempotencyRecordId: req.idempotencyRecord?._id,
      });
      return res.status(200).json({ success: true, message: 'Background removed successfully', data });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/resize',
  requireAuth,
  toolLimiter,
  requireIdempotencyKey('resize'),
  validateBody(resizeSchema),
  async (req, res, next) => {
    try {
      const { imageId, width, height, maintainAspectRatio } = req.validatedBody;
      const data = await executeCloudinaryTool({
        userId: req.user._id,
        imageId,
        operationType: 'resize',
        parameters: { width, height, maintainAspectRatio },
        transformation: [{ width, height, crop: maintainAspectRatio ? 'fit' : 'scale' }],
        idempotencyKey: req.headers['idempotency-key'],
        idempotencyRecordId: req.idempotencyRecord?._id,
        description: 'Image Resize',
      });
      return res.status(200).json({ success: true, message: 'Image resized successfully', data });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/compress',
  requireAuth,
  toolLimiter,
  requireIdempotencyKey('compress'),
  validateBody(compressSchema),
  async (req, res, next) => {
    try {
      const { imageId, quality } = req.validatedBody;
      const data = await executeCloudinaryTool({
        userId: req.user._id,
        imageId,
        operationType: 'compress',
        parameters: { quality },
        transformation: [{ quality }],
        idempotencyKey: req.headers['idempotency-key'],
        idempotencyRecordId: req.idempotencyRecord?._id,
        description: 'Image Compression',
      });
      return res.status(200).json({ success: true, message: 'Image compressed successfully', data });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/filter',
  requireAuth,
  toolLimiter,
  requireIdempotencyKey('filter'),
  validateBody(filterSchema),
  async (req, res, next) => {
    try {
      const { imageId, ...filterParams } = req.validatedBody;
      const data = await executeCloudinaryTool({
        userId: req.user._id,
        imageId,
        operationType: 'filter',
        parameters: filterParams,
        transformation: buildFilterTransformation(filterParams),
        idempotencyKey: req.headers['idempotency-key'],
        idempotencyRecordId: req.idempotencyRecord?._id,
        description: 'Image Filters',
      });
      return res.status(200).json({ success: true, message: 'Filters applied successfully', data });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/convert',
  requireAuth,
  toolLimiter,
  requireIdempotencyKey('convert'),
  validateBody(convertSchema),
  async (req, res, next) => {
    try {
      const { imageId, targetFormat } = req.validatedBody;
      const transformation =
        targetFormat === 'jpg' ? [{ background: 'white', fetch_format: 'jpg' }] : [{ fetch_format: targetFormat }];
      const data = await executeCloudinaryTool({
        userId: req.user._id,
        imageId,
        operationType: 'convert',
        parameters: { targetFormat },
        transformation,
        targetFormat,
        idempotencyKey: req.headers['idempotency-key'],
        idempotencyRecordId: req.idempotencyRecord?._id,
        description: 'Format Conversion',
      });
      return res.status(200).json({ success: true, message: 'Image converted successfully', data });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
