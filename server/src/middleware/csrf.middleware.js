const ApiError = require('../utils/ApiError');

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function verifyCsrfOrigin(req, res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  // Provider webhooks use their own HMAC signature verification
  if (req.path.startsWith('/webhooks/')) {
    return next();
  }

  const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
  const origin = req.headers.origin;

  if (origin && origin !== allowedOrigin) {
    return next(new ApiError(403, 'CSRF_ORIGIN_MISMATCH', 'Cross-origin request blocked'));
  }

  return next();
}

module.exports = { verifyCsrfOrigin };
