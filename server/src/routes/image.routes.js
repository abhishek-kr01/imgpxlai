const express = require('express');
const rateLimit = require('express-rate-limit');
const { requireAuth } = require('../middleware/auth.middleware');
const { handleImageUploadMiddleware } = require('../middleware/upload.middleware');
const { uploadImage, getImages, getHistory, getImageById, deleteImage } = require('../controllers/image.controller');

const router = express.Router();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/upload', requireAuth, uploadLimiter, handleImageUploadMiddleware, uploadImage);
router.get('/history', requireAuth, getHistory);
router.get('/', requireAuth, getImages);
router.get('/:imageId', requireAuth, getImageById);
router.delete('/:imageId', requireAuth, deleteImage);

module.exports = router;
