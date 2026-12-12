const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    navGroup: {
      type: String,
      enum: ['T-Shirts', 'Shirts', 'Bottomwear', 'Hoodies', 'Footwear', 'Accessories', 'Featured'],
      default: 'Featured',
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    showInHomepage: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
