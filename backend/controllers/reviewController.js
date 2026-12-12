const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { asyncHandler } = require('../utils/helpers');

async function recalculateProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingAvg: Number(stats[0].avgRating.toFixed(1)),
      reviewCount: stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingAvg: 4.5,
      reviewCount: 0,
    });
  }
}

exports.getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({
    product: req.params.productId,
    isApproved: true,
  }).sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

exports.createReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'You have already submitted a review for this product.',
    });
  }

  const verifiedOrder = await Order.findOne({
    user: req.user._id,
    orderStatus: { $ne: 'Cancelled' },
    'items.product': productId,
  });

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    userName: req.user.fullName,
    rating: Number(rating),
    title: title || '',
    comment,
    isVerifiedPurchase: Boolean(verifiedOrder),
    isApproved: true,
  });

  await recalculateProductRating(product._id);

  res.status(201).json({
    success: true,
    message: 'Thank you for your review!',
    review,
  });
});

exports.adminGetReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('product', 'name slug images')
    .populate('user', 'fullName email')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

exports.adminUpdateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }
  if (req.body.isApproved !== undefined) {
    review.isApproved = Boolean(req.body.isApproved);
  }
  await review.save();
  await recalculateProductRating(review.product);
  res.json({ success: true, message: 'Review updated.', review });
});

exports.adminDeleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }
  await recalculateProductRating(review.product);
  res.json({ success: true, message: 'Review deleted.' });
});
