const mongoose = require('mongoose');

const imageOperationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sourceImageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Image',
      required: true,
      index: true,
    },
    operationType: {
      type: String,
      required: true,
      enum: ['bg_remove', 'resize', 'compress', 'filter', 'convert'],
    },
    parameters: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    resultPublicId: {
      type: String,
      default: '',
    },
    resultUrl: {
      type: String,
      default: '',
    },
    resultFormat: {
      type: String,
      default: '',
    },
    resultBytes: {
      type: Number,
      default: 0,
    },
    creditsUsed: {
      type: Number,
      required: true,
      default: 1,
    },
    idempotencyKey: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED'],
      default: 'PROCESSING',
    },
    errorMessage: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

imageOperationSchema.index({ userId: 1, createdAt: -1 });
imageOperationSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });

module.exports =
  mongoose.models.ImageOperation ||
  mongoose.model('ImageOperation', imageOperationSchema);
