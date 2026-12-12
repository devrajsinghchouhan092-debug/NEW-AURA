const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Banner headline is required'],
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    badge: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Banner image is required'],
    },
    mobileImage: {
      type: String,
      default: '',
    },
    ctaText: {
      type: String,
      default: 'EXPLORE COLLECTION',
      trim: true,
    },
    ctaLink: {
      type: String,
      default: '/products',
      trim: true,
    },
    secondaryCtaText: {
      type: String,
      default: '',
      trim: true,
    },
    secondaryCtaLink: {
      type: String,
      default: '',
      trim: true,
    },
    type: {
      type: String,
      enum: ['hero', 'promo'],
      default: 'hero',
      index: true,
    },
    theme: {
      type: String,
      enum: ['dark', 'light', 'accent'],
      default: 'dark',
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Banner', bannerSchema);
