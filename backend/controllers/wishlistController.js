const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { asyncHandler } = require('../utils/helpers');

exports.getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  const activeProducts = wishlist.products.filter((p) => p && p.isPublished);
  res.json({
    success: true,
    products: activeProducts,
  });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ user: req.user._id, products: [] });
  }

  const exists = wishlist.products.some((id) => String(id) === String(productId));
  let added = false;

  if (exists) {
    wishlist.products = wishlist.products.filter((id) => String(id) !== String(productId));
  } else {
    wishlist.products.push(productId);
    added = true;
  }

  await wishlist.save();
  await wishlist.populate({
    path: 'products',
    populate: { path: 'category', select: 'name slug' },
  });

  res.json({
    success: true,
    added,
    message: added ? 'Saved to your wishlist.' : 'Removed from wishlist.',
    products: wishlist.products.filter((p) => p && p.isPublished),
  });
});
