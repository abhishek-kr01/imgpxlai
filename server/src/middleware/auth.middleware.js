const User = require('../models/User');
const { verifyToken } = require('../services/auth.service');
const ApiError = require('../utils/ApiError');

const AUTH_COOKIE_NAME = 'imgpxlai_token';

async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required'));
    }
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub);
    if (!user || user.status !== 'active') {
      return next(new ApiError(401, 'UNAUTHORIZED', 'Invalid or inactive user session'));
    }
    req.user = user;
    return next();
  } catch (err) {
    return next(new ApiError(401, 'INVALID_TOKEN', 'Session expired or invalid'));
  }
}

module.exports = { requireAuth, AUTH_COOKIE_NAME };
