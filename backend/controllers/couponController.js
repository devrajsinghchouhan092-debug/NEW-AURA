const Coupon = require('../models/Coupon');
const { evaluateCoupon } = require('../utils/pricing');
const { asyncHandler } = require('../utils/helpers');

exports.validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  const result = await evaluateCoupon(code, Number(subtotal));
  if (!result.valid) {
    return res.status(400).json({ success: false, message: result.message });
  }
  res.json({
    success: true,
    coupon: result.coupon,
    discount: result.discount,
    message: result.message,
  });
});

exports.getPublicCoupons = asyncHandler(async (req, res) => {
  const now = new Date();
  const coupons = await Coupon.find({
    isActive: true,
    expiresAt: { $gte: now },
  })
    .select('code description discountType discountValue maxDiscount minOrderValue expiresAt')
    .sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

exports.adminGetCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

exports.createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, message: 'Coupon created.', coupon });
});

exports.updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Coupon not found.' });
  }
  res.json({ success: true, message: 'Coupon updated.', coupon });
});

exports.deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Coupon not found.' });
  }
  res.json({ success: true, message: 'Coupon deleted.' });
});
