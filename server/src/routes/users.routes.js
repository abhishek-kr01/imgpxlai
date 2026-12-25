const express = require('express');
const { z } = require('zod');
const { requireAuth, AUTH_COOKIE_NAME } = require('../middleware/auth.middleware');
const User = require('../models/User');
const Image = require('../models/Image');
const ImageOperation = require('../models/ImageOperation');
const { deleteAsset } = require('../integrations/cloudinary.integration');
const { getSafeUser } = require('../services/auth.service');
const ApiError = require('../utils/ApiError');

const router = express.Router();

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    themePreference: z.enum(['dark', 'light']).optional(),
  })
  .strict();

const deleteAccountSchema = z.object({
  confirmation: z.literal('DELETE'),
});

router.patch('/profile', requireAuth, async (req, res, next) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new ApiError(400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid profile update'));
    }

    const updates = {};
    if (parsed.data.name !== undefined) updates.name = parsed.data.name;
    if (parsed.data.themePreference !== undefined) updates.themePreference = parsed.data.themePreference;

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { returnDocument: 'after' });
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: getSafeUser(user) },
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/account', requireAuth, async (req, res, next) => {
  try {
    const parsed = deleteAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new ApiError(400, 'CONFIRMATION_REQUIRED', 'Please type DELETE to confirm account deletion'));
    }

    const userId = req.user._id;
    const [images, operations] = await Promise.all([
      Image.find({ userId, isDeleted: false }).select('cloudinaryPublicId').lean(),
      ImageOperation.find({ userId, resultPublicId: { $ne: '' } }).select('resultPublicId').lean(),
    ]);

    await Promise.allSettled([
      ...images.map((img) => deleteAsset(img.cloudinaryPublicId)),
      ...operations.map((op) => deleteAsset(op.resultPublicId)),
    ]);

    await Image.updateMany({ userId }, { $set: { isDeleted: true } });
    await User.findByIdAndUpdate(userId, { $set: { status: 'deleted' } });

    const isProd = process.env.NODE_ENV === 'production';
    res.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      path: '/',
    });

    return res.status(200).json({
      success: true,
      message: 'Account deleted successfully',
      data: null,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
