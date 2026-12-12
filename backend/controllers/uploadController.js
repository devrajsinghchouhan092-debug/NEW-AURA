const fs = require('fs');
const path = require('path');
const MediaAsset = require('../models/MediaAsset');
const { uploadsDir } = require('../middleware/upload');
const { asyncHandler } = require('../utils/helpers');

exports.uploadSingle = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
  }

  const folder = (req.query.folder || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
  const url = `/uploads/${folder}/${req.file.filename}`;

  const asset = await MediaAsset.create({
    title: req.body.title || req.file.originalname,
    url,
    folder,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    uploadedBy: req.user?._id,
  });

  res.status(201).json({
    success: true,
    message: 'Image uploaded successfully.',
    url,
    asset,
  });
});

exports.uploadMultiple = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, message: 'Please select one or more images.' });
  }

  const folder = (req.query.folder || 'products').replace(/[^a-zA-Z0-9_-]/g, '');
  const assets = [];
  for (const file of req.files) {
    const url = `/uploads/${folder}/${file.filename}`;
    const asset = await MediaAsset.create({
      title: file.originalname,
      url,
      folder,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      uploadedBy: req.user?._id,
    });
    assets.push(asset);
  }

  res.status(201).json({
    success: true,
    message: `${assets.length} image(s) uploaded.`,
    urls: assets.map((a) => a.url),
    assets,
  });
});

exports.getMediaLibrary = asyncHandler(async (req, res) => {
  const assets = await MediaAsset.find().sort({ createdAt: -1 });
  res.json({ success: true, assets });
});

exports.deleteMediaAsset = asyncHandler(async (req, res) => {
  const asset = await MediaAsset.findByIdAndDelete(req.params.id);
  if (!asset) {
    return res.status(404).json({ success: false, message: 'Media asset not found.' });
  }

  if (asset.url && asset.url.startsWith('/uploads/')) {
    const rel = asset.url.replace('/uploads/', '');
    const filePath = path.join(uploadsDir, rel);
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, () => {});
    }
  }

  res.json({ success: true, message: 'Media asset deleted.' });
});
