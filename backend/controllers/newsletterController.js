const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const { asyncHandler } = require('../utils/helpers');

exports.subscribe = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email address is required.' });
  }

  const normalized = email.toLowerCase().trim();
  const existing = await NewsletterSubscriber.findOne({ email: normalized });
  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
    }
    return res.json({
      success: true,
      message: 'You are subscribed to NEW AURA drops and exclusive offers.',
    });
  }

  await NewsletterSubscriber.create({ email: normalized });
  res.status(201).json({
    success: true,
    message: 'Welcome to the Inner Circle! Check your inbox for 10% off.',
  });
});

exports.adminGetSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 });
  res.json({ success: true, subscribers });
});

exports.adminDeleteSubscriber = asyncHandler(async (req, res) => {
  await NewsletterSubscriber.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Subscriber removed.' });
});
