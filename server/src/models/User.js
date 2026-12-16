const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    credits: {
      type: Number,
      required: true,
      default: 10,
      min: 0,
    },
    reservedCredits: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    hasReceivedFreeCredits: {
      type: Boolean,
      required: true,
      default: true,
    },
    totalImagesProcessed: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    themePreference: {
      type: String,
      enum: ['dark', 'light'],
      default: 'dark',
    },
    status: {
      type: String,
      required: true,
      enum: ['active', 'suspended', 'deleted'],
      default: 'active',
    },
    lastLoginAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
