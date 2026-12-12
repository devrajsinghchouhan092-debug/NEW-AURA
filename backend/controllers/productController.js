const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const { slugify, asyncHandler } = require('../utils/helpers');

exports.getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    navGroup,
    minPrice,
    maxPrice,
    size,
    color,
    minDiscount,
    isNewArrival,
    isBestSeller,
    isTrending,
    includeUnpublished,
    sort = 'popularity',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};
  const isAdmin = req.user && req.user.role === 'admin';
  if (!(isAdmin && includeUnpublished === 'true')) {
    filter.isPublished = true;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { name: regex },
      { shortDescription: regex },
      { description: regex },
      { tags: regex },
      { sku: regex },
    ];
  }

  if (category) {
    const slugsOrIds = String(category)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const objectIds = slugsOrIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
    const slugs = slugsOrIds.filter((id) => !mongoose.Types.ObjectId.isValid(id));

    const matchedCategories = await Category.find({
      $or: [
        ...(objectIds.length ? [{ _id: { $in: objectIds } }] : []),
        ...(slugs.length ? [{ slug: { $in: slugs.map((s) => s.toLowerCase()) } }] : []),
      ],
    }).select('_id');

    const catIds = matchedCategories.map((c) => c._id);
    if (catIds.length > 0) {
      filter.category = { $in: catIds };
    } else {
      return res.json({
        success: true,
        products: [],
        pagination: { total: 0, page: 1, limit: Number(limit) || 12, pages: 0 },
      });
    }
  } else if (navGroup) {
    const matchedCategories = await Category.find({
      navGroup: new RegExp(`^${String(navGroup).trim()}$`, 'i'),
      isActive: true,
    }).select('_id');
    const catIds = matchedCategories.map((c) => c._id);
    if (catIds.length > 0) {
      filter.category = { $in: catIds };
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.sellingPrice = {};
    if (minPrice !== undefined && minPrice !== '') filter.sellingPrice.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.sellingPrice.$lte = Number(maxPrice);
  }

  if (size) {
    const sizesArr = String(size)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (sizesArr.length) {
      filter.sizes = {
        $elemMatch: {
          size: { $in: sizesArr },
          stock: { $gt: 0 },
        },
      };
    }
  }

  if (color) {
    const colorsArr = String(color)
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    if (colorsArr.length) {
      filter['colors.name'] = {
        $in: colorsArr.map((c) => new RegExp(`^${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')),
      };
    }
  }

  if (minDiscount !== undefined && minDiscount !== '') {
    filter.discountPercent = { $gte: Number(minDiscount) };
  }

  if (isNewArrival === 'true') filter.isNewArrival = true;
  if (isBestSeller === 'true') filter.isBestSeller = true;
  if (isTrending === 'true') filter.isTrending = true;

  let sortObj = { salesCount: -1, isBestSeller: -1, createdAt: -1 };
  if (sort === 'price_asc') sortObj = { sellingPrice: 1, createdAt: -1 };
  else if (sort === 'price_desc') sortObj = { sellingPrice: -1, createdAt: -1 };
  else if (sort === 'newest') sortObj = { isNewArrival: -1, createdAt: -1 };
  else if (sort === 'discount') sortObj = { discountPercent: -1, salesCount: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug navGroup')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

exports.getProductFilters = asyncHandler(async (req, res) => {
  const products = await Product.find({ isPublished: true }).select('sizes colors sellingPrice');
  const sizeSet = new Set();
  const colorMap = new Map();
  let minP = Infinity;
  let maxP = 0;

  for (const p of products) {
    if (p.sellingPrice < minP) minP = p.sellingPrice;
    if (p.sellingPrice > maxP) maxP = p.sellingPrice;
    for (const s of p.sizes || []) {
      if (s.stock > 0) sizeSet.add(s.size);
    }
    for (const c of p.colors || []) {
      if (!colorMap.has(c.name)) colorMap.set(c.name, c.hex);
    }
  }

  res.json({
    success: true,
    sizes: Array.from(sizeSet),
    colors: Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex })),
    priceRange: {
      min: minP === Infinity ? 0 : minP,
      max: maxP || 5000,
    },
  });
});

exports.getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(slug) ? { $or: [{ slug }, { _id: slug }] } : { slug };

  const product = await Product.findOne(query).populate('category', 'name slug navGroup');
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const isAdmin = req.user && req.user.role === 'admin';
  if (!product.isPublished && !isAdmin) {
    return res.status(404).json({ success: false, message: 'Product is currently unavailable.' });
  }

  const [relatedProducts, reviews] = await Promise.all([
    Product.find({
      category: product.category?._id || product.category,
      _id: { $ne: product._id },
      isPublished: true,
    })
      .populate('category', 'name slug')
      .limit(4)
      .sort({ salesCount: -1 }),
    Review.find({ product: product._id, isApproved: true }).sort({ createdAt: -1 }),
  ]);

  res.json({
    success: true,
    product,
    relatedProducts,
    reviews,
  });
});

exports.checkPincode = asyncHandler(async (req, res) => {
  const { pincode } = req.params;
  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    return res.status(400).json({
      success: false,
      serviceable: false,
      message: 'Please enter a valid 6-digit Indian PIN code.',
    });
  }

  const firstDigit = pincode[0];
  const isMetroZone = ['1', '4', '5', '6', '7'].includes(firstDigit);
  const minDays = isMetroZone ? 2 : 4;
  const maxDays = isMetroZone ? 4 : 6;

  const estDate = new Date();
  estDate.setDate(estDate.getDate() + maxDays);

  res.json({
    success: true,
    serviceable: true,
    pincode,
    codAvailable: true,
    expressAvailable: isMetroZone,
    estimatedDays: `${minDays}-${maxDays} business days`,
    estimatedDeliveryText: `Estimated delivery by ${estDate.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })}`,
    message: `Delivery available to ${pincode}. Cash on Delivery & 30-day easy returns supported.`,
  });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (!body.slug && body.name) {
    body.slug = `${slugify(body.name)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const product = await Product.create(body);
  const populated = await product.populate('category', 'name slug navGroup');

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product: populated,
  });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const fields = [
    'name',
    'slug',
    'sku',
    'shortDescription',
    'description',
    'category',
    'sellingPrice',
    'mrp',
    'images',
    'sizes',
    'colors',
    'specifications',
    'tags',
    'isNewArrival',
    'isBestSeller',
    'isTrending',
    'isPublished',
  ];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }

  await product.save();
  const populated = await product.populate('category', 'name slug navGroup');

  res.json({
    success: true,
    message: 'Product updated successfully.',
    product: populated,
  });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  res.json({
    success: true,
    message: 'Product deleted successfully.',
  });
});
