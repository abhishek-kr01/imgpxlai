const crypto = require('crypto');
const IdempotencyRecord = require('../models/IdempotencyRecord');
const ApiError = require('../utils/ApiError');

function hashRequest(body) {
  return crypto.createHash('sha256').update(JSON.stringify(body || {})).digest('hex');
}

function requireIdempotencyKey(operation) {
  return async (req, res, next) => {
    const key = req.headers['idempotency-key'];
    if (!key || typeof key !== 'string' || key.trim().length < 8 || key.length > 128) {
      return next(new ApiError(400, 'INVALID_IDEMPOTENCY_KEY', 'A valid Idempotency-Key header is required'));
    }

    const userId = req.user._id;
    const requestHash = hashRequest(req.body);

    try {
      const existing = await IdempotencyRecord.findOne({ userId, key: key.trim(), operation }).lean();
      if (existing) {
        if (existing.requestHash !== requestHash) {
          return next(new ApiError(409, 'IDEMPOTENCY_CONFLICT', 'Idempotency-Key reused with different payload'));
        }
        if (existing.status === 'IN_PROGRESS') {
          return next(new ApiError(409, 'REQUEST_IN_PROGRESS', 'A request with this Idempotency-Key is currently processing'));
        }
        if (existing.status === 'COMPLETED' && existing.responseStatus) {
          return res.status(existing.responseStatus).json(existing.responseBody);
        }
      }

      const record = await IdempotencyRecord.create({
        userId,
        key: key.trim(),
        operation,
        requestHash,
        status: 'IN_PROGRESS',
      });

      req.idempotencyRecord = record;
      return next();
    } catch (err) {
      if (err.code === 11000) {
        return next(new ApiError(409, 'REQUEST_IN_PROGRESS', 'Duplicate concurrent request detected'));
      }
      return next(err);
    }
  };
}

module.exports = { requireIdempotencyKey };
