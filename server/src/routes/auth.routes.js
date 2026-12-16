const express = require('express');
const rateLimit = require('express-rate-limit');
const { googleLogin, googleCallback, getMe, logout } = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
});

router.get('/google', authLimiter, googleLogin);
router.get('/google/callback', authLimiter, googleCallback);
router.get('/me', requireAuth, getMe);
router.post('/logout', logout);

module.exports = router;
