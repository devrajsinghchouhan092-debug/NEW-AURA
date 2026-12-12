const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { computeCartTotals } = require('../utils/pricing');
const { asyncHandler } = require('../utils/helpers');

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `NA-${datePart}-${randPart}`;
}

exports.createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod = 'COD', couponCode, directItem, customerNote = '' } = req.body;

  if (
    !shippingAddress ||
    !shippingAddress.fullName ||
    !shippingAddress.mobile ||
    !shippingAddress.pincode ||
    !shippingAddress.addressLine1 ||
    !shippingAddress.city ||
    !shippingAddress.state
  ) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a complete shipping address including PIN code.',
    });
  }

  if (!/^[1-9][0-9]{5}$/.test(String(shippingAddress.pincode).trim())) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid 6-digit PIN code.',
    });
  }

  if (paymentMethod === 'ONLINE_GATEWAY') {
    return res.status(501).json({
      success: false,
      gatewayIntegrationRequired: true,
      message:
        'Online payment gateway (Razorpay/Stripe) requires live merchant credentials. Please select Cash on Delivery (COD) to place your order now.',
    });
  }

  if (paymentMethod !== 'COD') {
    return res.status(400).json({
      success: false,
      message: 'Unsupported payment method.',
    });
  }

  // Build line items either from direct Buy Now item or from user's persisted Cart
  let sourceItems = [];
  let activeCouponCode = couponCode || '';
  let fromCart = false;

  if (directItem && directItem.productId) {
    const prod = await Product.findById(directItem.productId);
    if (!prod || !prod.isPublished) {
      return res.status(404).json({ success: false, message: 'Selected product is unavailable.' });
    }
    sourceItems = [
      {
        product: prod,
        size: directItem.size,
        color: directItem.color,
        quantity: Math.max(1, parseInt(directItem.quantity, 10) || 1),
      },
    ];
  } else {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Your shopping bag is empty.' });
    }
    sourceItems = cart.items.filter((i) => i.product && i.product.isPublished);
    if (!activeCouponCode) activeCouponCode = cart.couponCode;
    fromCart = true;
  }

  if (sourceItems.length === 0) {
    return res.status(400).json({ success: false, message: 'No purchasable items found.' });
  }

  // Validate stock for every item before decrementing
  const orderItems = [];
  for (const item of sourceItems) {
    const prod = await Product.findById(item.product._id || item.product);
    if (!prod || !prod.isPublished) {
      return res.status(400).json({ success: false, message: 'One of the products is no longer available.' });
    }
    const sizeEntry = prod.sizes.find((s) => s.size === item.size);
    if (!sizeEntry || sizeEntry.stock < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${prod.name} (Size ${item.size}). Available: ${sizeEntry ? sizeEntry.stock : 0}.`,
      });
    }
    orderItems.push({
      product: prod._id,
      name: prod.name,
      slug: prod.slug,
      image: prod.images[0],
      sku: prod.sku,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      price: prod.sellingPrice,
      mrp: prod.mrp,
    });
  }

  // Server-side price & coupon verification
  const totals = await computeCartTotals(sourceItems, activeCouponCode);

  // Decrement inventory and increment salesCount
  for (const item of orderItems) {
    const prod = await Product.findById(item.product);
    const sizeEntry = prod.sizes.find((s) => s.size === item.size);
    sizeEntry.stock = Math.max(0, sizeEntry.stock - item.quantity);
    prod.salesCount = (prod.salesCount || 0) + item.quantity;
    await prod.save();
  }

  if (totals.couponCode) {
    await Coupon.findOneAndUpdate({ code: totals.couponCode }, { $inc: { usedCount: 1 } });
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    orderStatus: 'Pending',
    statusHistory: [
      {
        status: 'Pending',
        note: 'Order placed via Cash on Delivery.',
        updatedAt: new Date(),
      },
    ],
    mrpTotal: totals.mrpTotal,
    subtotal: totals.subtotal,
    productDiscount: totals.productDiscount,
    couponCode: totals.couponCode,
    couponDiscount: totals.couponDiscount,
    shippingCharge: totals.shippingCharge,
    totalAmount: totals.totalAmount,
    customerNote,
  });

  if (fromCart) {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: '' });
  }

  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    order,
  });
});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

exports.getMyOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  res.json({ success: true, order });
});

exports.cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  if (!['Pending', 'Confirmed'].includes(order.orderStatus)) {
    return res.status(400).json({
      success: false,
      message: `Order cannot be cancelled once it is ${order.orderStatus}.`,
    });
  }

  // Restore inventory
  for (const item of order.items) {
    const prod = await Product.findById(item.product);
    if (prod) {
      const sizeEntry = prod.sizes.find((s) => s.size === item.size);
      if (sizeEntry) sizeEntry.stock += item.quantity;
      prod.salesCount = Math.max(0, (prod.salesCount || 0) - item.quantity);
      await prod.save();
    }
  }

  order.orderStatus = 'Cancelled';
  order.statusHistory.push({
    status: 'Cancelled',
    note: req.body.reason || 'Cancelled by customer.',
    updatedAt: new Date(),
  });
  await order.save();

  res.json({
    success: true,
    message: 'Order cancelled and stock restored.',
    order,
  });
});

// Admin Order Endpoints
exports.adminGetOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.orderStatus = status;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'shippingAddress.fullName': regex },
      { 'shippingAddress.mobile': regex },
      { 'shippingAddress.city': regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'fullName email mobile')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
  });
});

exports.adminGetOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'fullName email mobile');
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  res.json({ success: true, order });
});

exports.adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const prevStatus = order.orderStatus;
  if (orderStatus && orderStatus !== prevStatus) {
    // Restore stock if moving into Cancelled from non-cancelled
    if (orderStatus === 'Cancelled' && prevStatus !== 'Cancelled') {
      for (const item of order.items) {
        const prod = await Product.findById(item.product);
        if (prod) {
          const sizeEntry = prod.sizes.find((s) => s.size === item.size);
          if (sizeEntry) sizeEntry.stock += item.quantity;
          prod.salesCount = Math.max(0, (prod.salesCount || 0) - item.quantity);
          await prod.save();
        }
      }
    }

    order.orderStatus = orderStatus;
    if (orderStatus === 'Delivered' && order.paymentMethod === 'COD' && !paymentStatus) {
      order.paymentStatus = 'Paid';
    }
    order.statusHistory.push({
      status: orderStatus,
      note: note || `Order status updated to ${orderStatus} by admin.`,
      updatedAt: new Date(),
    });
  }

  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
  }

  await order.save();
  const populated = await order.populate('user', 'fullName email mobile');
  res.json({
    success: true,
    message: 'Order updated successfully.',
    order: populated,
  });
});
