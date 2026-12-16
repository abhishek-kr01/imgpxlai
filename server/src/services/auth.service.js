const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');
const ApiError = require('../utils/ApiError');

const JWT_ALGORITHM = 'HS256';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(500, 'JWT_CONFIG_MISSING', 'JWT_SECRET is not configured');
  }
  return secret;
}

function signToken(userId) {
  return jwt.sign({ sub: userId.toString() }, getJwtSecret(), {
    algorithm: JWT_ALGORITHM,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), { algorithms: [JWT_ALGORITHM] });
}

function getSafeUser(user) {
  return {
    id: user._id,
    email: user.email,
    name: user.name,
    avatar: user.avatar,
    credits: user.credits,
    totalImagesProcessed: user.totalImagesProcessed,
    themePreference: user.themePreference,
    createdAt: user.createdAt,
  };
}

async function findOrCreateGoogleUser(profile) {
  let user = await User.findOne({ googleId: profile.googleId });
  if (user) {
    if (user.status !== 'active') {
      throw new ApiError(403, 'ACCOUNT_DISABLED', 'Your account is not active');
    }
    user.lastLoginAt = new Date();
    if (profile.avatar && user.avatar !== profile.avatar) {
      user.avatar = profile.avatar;
    }
    await user.save();
    return user;
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const created = await User.create(
        [
          {
            googleId: profile.googleId,
            email: profile.email,
            name: profile.name,
            avatar: profile.avatar,
            credits: 10,
            reservedCredits: 0,
            hasReceivedFreeCredits: true,
            lastLoginAt: new Date(),
          },
        ],
        { session }
      );
      user = created[0];
      await CreditTransaction.create(
        [
          {
            userId: user._id,
            type: 'SIGNUP_BONUS',
            amount: 10,
            balanceAfter: 10,
            reservedAfter: 0,
            referenceId: `signup_${user._id}`,
            status: 'COMPLETED',
            description: 'Welcome bonus: 10 free credits',
          },
        ],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
  return user;
}

module.exports = { signToken, verifyToken, getSafeUser, findOrCreateGoogleUser };
