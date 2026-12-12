const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { asyncHandler } = require('../utils/helpers');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    pendingOrders,
    totalCustomers,
    totalProducts,
    revenueAgg,
    recentOrders,
    bestSellingProducts,
    lowStockProducts,
    outOfStockProducts,
    salesByDayAgg,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: 'Pending' }),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]),
    Order.find()
      .populate('user', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(6),
    Product.find({ isPublished: true })
      .populate('category', 'name')
      .sort({ salesCount: -1 })
      .limit(5),
    Product.find({ totalStock: { $gt: 0, $lte: 15 } })
      .select('name sku totalStock sizes images')
      .limit(8),
    Product.find({ totalStock: 0 }).select('name sku totalStock images').limit(8),
    Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: 'Cancelled' },
          createdAt: { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

  // Fill 14-day timeline for smooth chart
  const salesMap = new Map(salesByDayAgg.map((d) => [d._id, d]));
  const salesChart = [];
  for (let i = 13; i >= 0; i--) {
    const dt = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = dt.toISOString().slice(0, 10);
    const found = salesMap.get(key);
    salesChart.push({
      date: key,
      label: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      revenue: found ? found.revenue : 0,
      orders: found ? found.orders : 0,
    });
  }

  res.json({
    success: true,
    stats: {
      totalRevenue,
      totalOrders,
      pendingOrders,
      totalCustomers,
      totalProducts,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: outOfStockProducts.length,
    },
    recentOrders,
    bestSellingProducts,
    lowStockProducts,
    outOfStockProducts,
    salesChart,
  });
});

exports.getCustomers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { role: 'customer' };
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { mobile: regex }];
  }

  const customers = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 });
  const orderStats = await Order.aggregate([
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: {
          $sum: { $cond: [{ $ne: ['$orderStatus', 'Cancelled'] }, '$totalAmount', 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));
  const enriched = customers.map((c) => {
    const s = statsMap.get(String(c._id));
    return {
      ...c.toObject(),
      orderCount: s?.orderCount || 0,
      totalSpent: s?.totalSpent || 0,
    };
  });

  res.json({ success: true, customers: enriched });
});

exports.getCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id).select('-passwordHash');
  if (!customer) {
    return res.status(404).json({ success: false, message: 'Customer not found.' });
  }
  const orders = await Order.find({ user: customer._id }).sort({ createdAt: -1 });
  res.json({ success: true, customer, orders });
});

exports.toggleCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id).select('-passwordHash');
  if (!customer || customer.role === 'admin') {
    return res.status(404).json({ success: false, message: 'Customer not found.' });
  }
  customer.isActive = !customer.isActive;
  await customer.save();
  res.json({
    success: true,
    message: `Customer account ${customer.isActive ? 'activated' : 'deactivated'}.`,
    customer,
  });
});

exports.getInventory = asyncHandler(async (req, res) => {
  const { filterType = 'all', search } = req.query;
  const query = {};
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ name: regex }, { sku: regex }];
  }
  if (filterType === 'low') {
    query.totalStock = { $gt: 0, $lte: 15 };
  } else if (filterType === 'out') {
    query.totalStock = 0;
  }

  const products = await Product.find(query)
    .populate('category', 'name')
    .sort({ totalStock: 1, name: 1 });

  res.json({ success: true, products });
});

exports.updateProductStock = asyncHandler(async (req, res) => {
  const { sizes } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  if (Array.isArray(sizes)) {
    product.sizes = sizes.map((s) => ({
      size: s.size,
      stock: Math.max(0, parseInt(s.stock, 10) || 0),
    }));
  }

  await product.save();
  res.json({
    success: true,
    message: 'Inventory updated.',
    product,
  });
});
