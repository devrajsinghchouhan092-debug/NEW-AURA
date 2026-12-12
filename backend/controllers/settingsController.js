const WebsiteSettings = require('../models/WebsiteSettings');
const { asyncHandler } = require('../utils/helpers');

exports.getSettings = asyncHandler(async (req, res) => {
  let settings = await WebsiteSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await WebsiteSettings.create({ key: 'default' });
  }
  res.json({ success: true, settings });
});

exports.updateSettings = asyncHandler(async (req, res) => {
  let settings = await WebsiteSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = new WebsiteSettings({ key: 'default' });
  }

  const fields = [
    'brandName',
    'tagline',
    'logoImage',
    'announcementText',
    'announcementActive',
    'announcementLink',
    'contactEmail',
    'contactPhone',
    'contactAddress',
    'freeShippingThreshold',
    'defaultShippingCharge',
    'footerAbout',
    'socialLinks',
    'promoStrip',
  ];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      settings[field] = req.body[field];
    }
  }

  await settings.save();
  res.json({
    success: true,
    message: 'Website settings updated.',
    settings,
  });
});
