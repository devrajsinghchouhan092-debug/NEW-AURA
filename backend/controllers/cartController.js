const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { computeCartTotals, evaluateCoupon } = require('../utils/pricing');
const { asyncHandler } = require('../utils/helpers');

async function buildCartResponse(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  // Filter out deleted or unpublished products
  const validItems = cart.items.filter((item) => item.product && item.product.isPublished);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  const summary = await computeCartTotals(validItems, cart.couponCode);

  if (cart.couponCode && !summary.couponValid) {
    // Keep couponCode cleared if no longer valid due to subtotal drop
    if (validItems.length === 0) {
      cart.couponCode = '';
      await cart.save();
    }
  }

  return {
    items: validItems,
    summary,
  };
}

exports.getCart = asyncHandler(async (req, res) => {
  const data = await buildCartResponse(req.user._id);
  res.json({ success: true, ...data });
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, size, color, quantity = 1 } = req.body;

  if (!productId || !size || !color) {
    return res.status(400).json({
      success: false,
      message: 'Please select a product, size, and colour before adding to bag.',
    });
  }

  const product = await Product.findById(productId);
  if (!product || !product.isPublished) {
    return res.status(404).json({ success: false, message: 'Product is unavailable.' });
  }

  const sizeEntry = product.sizes.find((s) => s.size === size);
  if (!sizeEntry || sizeEntry.stock < 1) {
    return res.status(400).json({
      success: false,
      message: `Size ${size} is currently out of stock.`,
    });
  }

  const qty = Math.max(1, Math.min(20, parseInt(quantity, 10) || 1));

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) =>
      String(item.product) === String(productId) &&
      item.size === size &&
      item.color.toLowerCase() === String(color).toLowerCase()
  );

  if (existingIndex > -1) {
    const newQty = cart.items[existingIndex].quantity + qty;
    if (newQty > sizeEntry.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${sizeEntry.stock} unit(s) available in size ${size}.`,
      });
    }
    cart.items[existingIndex].quantity = Math.min(20, newQty);
  } else {
    if (qty > sizeEntry.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${sizeEntry.stock} unit(s) available in size ${size}.`,
      });
    }
    cart.items.push({ product: productId, size, color, quantity: qty });
  }

  await cart.save();
  const data = await buildCartResponse(req.user._id);
  res.json({ success: true, message: 'Added to shopping bag.', ...data });
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const { quantity, size } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.status(404).json({ success: false, message: 'Cart not found.' });
  }

  const item = cart.items.id(itemId);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Cart item not found.' });
  }

  const product = await Product.findById(item.product);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product no longer exists.' });
  }

  const targetSize = size || item.size;
  const sizeEntry = product.sizes.find((s) => s.size === targetSize);
  if (!sizeEntry || sizeEntry.stock < 1) {
    return res.status(400).json({
      success: false,
      message: `Size ${targetSize} is out of stock.`,
    });
  }

  if (quantity !== undefined) {
    const qty = parseInt(quantity, 10);
    if (qty <= 0) {
      cart.items.pull(itemId);
    } else {
      if (qty > sizeEntry.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${sizeEntry.stock} unit(s) available in size ${targetSize}.`,
        });
      }
      item.quantity = Math.min(20, qty);
    }
  }

  if (size) {
    item.size = size;
    if (item.quantity > sizeEntry.stock) {
      item.quantity = sizeEntry.stock;
    }
  }

  await cart.save();
  const data = await buildCartResponse(req.user._id);
  res.json({ success: true, message: 'Bag updated.', ...data });
});

exports.removeCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.status(404).json({ success: false, message: 'Cart not found.' });
  }

  cart.items.pull(itemId);
  await cart.save();
  const data = await buildCartResponse(req.user._id);
  res.json({ success: true, message: 'Item removed from bag.', ...data });
});

exports.applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ success: false, message: 'Add items to your bag before applying a coupon.' });
  }

  if (!code || !code.trim()) {
    cart.couponCode = '';
    await cart.save();
    const data = await buildCartResponse(req.user._id);
    return res.json({ success: true, message: 'Coupon removed.', ...data });
  }

  const subtotal = cart.items.reduce((sum, item) => {
    if (!item.product) return sum;
    return sum + item.product.sellingPrice * item.quantity;
  }, 0);

  const check = await evaluateCoupon(code, subtotal);
  if (!check.valid) {
    return res.status(400).json({ success: false, message: check.message });
  }

  cart.couponCode = check.coupon.code;
  await cart.save();
  const data = await buildCartResponse(req.user._id);
  res.json({ success: true, message: check.message, ...data });
});

exports.clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: '' });
  const data = await buildCartResponse(req.user._id);
  res.json({ success: true, message: 'Bag cleared.', ...data });
});
