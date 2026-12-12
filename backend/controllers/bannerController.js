const Banner = require('../models/Banner');
const { asyncHandler } = require('../utils/helpers');

exports.getBanners = asyncHandler(async (req, res) => {
  const isAdmin = req.user && req.user.role === 'admin';
  const showAll = isAdmin && req.query.all === 'true';
  const filter = showAll ? {} : { isActive: true };
  if (req.query.type) filter.type = req.query.type;

  const banners = await Banner.find(filter).sort({ displayOrder: 1, createdAt: -1 });
  res.json({ success: true, banners });
});

exports.createBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.create(req.body);
  res.status(201).json({ success: true, message: 'Banner created.', banner });
});

exports.updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!banner) {
    return res.status(404).json({ success: false, message: 'Banner not found.' });
  }
  res.json({ success: true, message: 'Banner updated.', banner });
});

exports.deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) {
    return res.status(404).json({ success: false, message: 'Banner not found.' });
  }
  res.json({ success: true, message: 'Banner deleted.' });
});
