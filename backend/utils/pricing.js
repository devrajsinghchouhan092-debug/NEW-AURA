const Coupon = require('../models/Coupon');
const WebsiteSettings = require('../models/WebsiteSettings');

async function getShippingConfig() {
  const settings = await WebsiteSettings.findOne({ key: 'default' });
  return {
    freeShippingThreshold: settings?.freeShippingThreshold ?? 999,
    defaultShippingCharge: settings?.defaultShippingCharge ?? 79,
  };
}

async function evaluateCoupon(code, subtotal) {
  if (!code || !String(code).trim()) {
    return { valid: false, coupon: null, discount: 0, message: '' };
  }

  const normalized = String(code).trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized });

  if (!coupon) {
    return { valid: false, coupon: null, discount: 0, message: 'Invalid coupon code.' };
  }
  if (!coupon.isActive) {
    return { valid: false, coupon: null, discount: 0, message: 'This coupon is no longer active.' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { valid: false, coupon: null, discount: 0, message: 'This coupon has expired.' };
  }
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, coupon: null, discount: 0, message: 'Coupon usage limit reached.' };
  }
  if (subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      coupon: null,
      discount: 0,
      message: `Minimum order value of ₹${coupon.minOrderValue} required for ${coupon.code}.`,
    };
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount > 0 && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else {
    discount = Math.round(coupon.discountValue);
  }

  discount = Math.min(discount, subtotal);
  return {
    valid: true,
    coupon,
    discount,
    message: `Coupon ${coupon.code} applied! You save ₹${discount}.`,
  };
}

async function computeCartTotals(items, couponCode = '') {
  let mrpTotal = 0;
  let subtotal = 0;

  for (const item of items) {
    const prod = item.product;
    if (!prod || !prod.isPublished) continue;
    const qty = Number(item.quantity) || 1;
    mrpTotal += (prod.mrp || prod.sellingPrice) * qty;
    subtotal += prod.sellingPrice * qty;
  }

  const productDiscount = Math.max(0, mrpTotal - subtotal);
  const couponResult = await evaluateCoupon(couponCode, subtotal);
  const couponDiscount = couponResult.valid ? couponResult.discount : 0;

  const { freeShippingThreshold, defaultShippingCharge } = await getShippingConfig();
  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const shippingCharge =
    subtotal === 0 ? 0 : discountedSubtotal >= freeShippingThreshold ? 0 : defaultShippingCharge;
  const totalAmount = Math.max(0, discountedSubtotal + shippingCharge);

  return {
    mrpTotal,
    subtotal,
    productDiscount,
    couponCode: couponResult.valid ? couponResult.coupon.code : '',
    couponDiscount,
    couponMessage: couponCode ? couponResult.message : '',
    couponValid: couponResult.valid,
    shippingCharge,
    freeShippingThreshold,
    totalAmount,
  };
}

module.exports = { evaluateCoupon, computeCartTotals, getShippingConfig };
