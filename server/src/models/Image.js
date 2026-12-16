const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    cloudinaryPublicId: {
      type: String,
      required: true,
      unique: true,
    },
    cloudinaryAssetId: {
      type: String,
      default: '',
    },
    secureUrl: {
      type: String,
      required: true,
    },
    format: {
      type: String,
      required: true,
      enum: ['jpg', 'jpeg', 'png', 'webp'],
    },
    mimeType: {
      type: String,
      required: true,
    },
    width: {
      type: Number,
      required: true,
      min: 1,
    },
    height: {
      type: Number,
      required: true,
      min: 1,
    },
    bytes: {
      type: Number,
      required: true,
      min: 1,
      max: 10485760,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

imageSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.models.Image || mongoose.model('Image', imageSchema);
