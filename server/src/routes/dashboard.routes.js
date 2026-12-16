const express = require('express');
const { requireAuth } = require('../middleware/auth.middleware');
const Image = require('../models/Image');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const [totalUploadedImages, recentImages] = await Promise.all([
      Image.countDocuments({ userId: req.user._id, isDeleted: false }),
      Image.find({ userId: req.user._id, isDeleted: false })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Dashboard data retrieved',
      data: {
        credits: req.user.credits,
        totalUploadedImages,
        totalImagesProcessed: req.user.totalImagesProcessed || 0,
        recentImages,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
