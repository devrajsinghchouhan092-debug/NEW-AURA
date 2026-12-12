const mongoose = require('mongoose');

const mediaAssetSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    folder: {
      type: String,
      default: 'general',
      trim: true,
    },
    mimeType: {
      type: String,
      default: 'image/jpeg',
    },
    sizeBytes: {
      type: Number,
      default: 0,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MediaAsset', mediaAssetSchema);
