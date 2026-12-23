const mongoose = require('mongoose');

const creditPackageSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    priceInPaise: {
      type: Number,
      required: true,
      min: 100,
    },
    credits: {
      type: Number,
      required: true,
      min: 1,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.CreditPackage ||
  mongoose.model('CreditPackage', creditPackageSchema);
