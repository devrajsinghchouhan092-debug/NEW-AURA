const mongoose = require('mongoose');

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    brandName: {
      type: String,
      default: 'NEW AURA',
    },
    tagline: {
      type: String,
      default: 'Contemporary Men’s Fashion & Urban Streetwear',
    },
    logoImage: {
      type: String,
      default: '',
    },
    announcementText: {
      type: String,
      default: 'NEW SEASON, NEW STYLE | EXTRA 10% OFF ON YOUR FIRST ORDER — CODE: AURA10',
    },
    announcementActive: {
      type: Boolean,
      default: true,
    },
    announcementLink: {
      type: String,
      default: '/products?sort=newest',
    },
    contactEmail: {
      type: String,
      default: 'care@newaura.in',
    },
    contactPhone: {
      type: String,
      default: '+91 80 4568 9200',
    },
    contactAddress: {
      type: String,
      default: 'New Aura Studio, Indiranagar 100 Feet Road, Bengaluru 560038, India',
    },
    freeShippingThreshold: {
      type: Number,
      default: 999,
    },
    defaultShippingCharge: {
      type: Number,
      default: 79,
    },
    footerAbout: {
      type: String,
      default:
        'NEW AURA crafts elevated everyday menswear—uniting heavyweight organic fabrics, tailored streetwear silhouettes, and accessible luxury for the modern wardrobe.',
    },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com/newaura.official' },
      twitter: { type: String, default: 'https://x.com/newaura_in' },
      facebook: { type: String, default: 'https://facebook.com/newauraofficial' },
      youtube: { type: String, default: 'https://youtube.com/@newaura' },
    },
    promoStrip: {
      badge: { type: String, default: 'MEMBERS EXCLUSIVE' },
      title: { type: String, default: 'ELEVATE YOUR EVERYDAY ROTATION' },
      subtitle: { type: String, default: 'Free express shipping on orders above ₹999 + hassle-free 30-day exchanges.' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WebsiteSettings', websiteSettingsSchema);
