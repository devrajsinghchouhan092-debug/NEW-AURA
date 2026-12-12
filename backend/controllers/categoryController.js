const Category = require('../models/Category');
const Product = require('../models/Product');
const { slugify, asyncHandler } = require('../utils/helpers');

exports.getCategories = asyncHandler(async (req, res) => {
  const isAdmin = req.user && req.user.role === 'admin';
  const showAll = isAdmin && req.query.all === 'true';

  const filter = showAll ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });

  const counts = await Product.aggregate([
    { $match: showAll ? {} : { isPublished: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const enriched = categories.map((cat) => ({
    ...cat.toObject(),
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  res.json({
    success: true,
    categories: enriched,
  });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, slug, description, image, navGroup, displayOrder, showInHomepage, isActive } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Category name is required.' });
  }

  const category = await Category.create({
    name: name.trim(),
    slug: slug ? slugify(slug) : slugify(name),
    description: description || '',
    image: image || '',
    navGroup: navGroup || 'Featured',
    displayOrder: Number(displayOrder) || 0,
    showInHomepage: showInHomepage !== undefined ? Boolean(showInHomepage) : true,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }

  const { name, slug, description, image, navGroup, displayOrder, showInHomepage, isActive } = req.body;
  if (name !== undefined) category.name = name.trim();
  if (slug !== undefined) category.slug = slugify(slug);
  if (description !== undefined) category.description = description;
  if (image !== undefined) category.image = image;
  if (navGroup !== undefined) category.navGroup = navGroup;
  if (displayOrder !== undefined) category.displayOrder = Number(displayOrder);
  if (showInHomepage !== undefined) category.showInHomepage = Boolean(showInHomepage);
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();
  res.json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const linkedProducts = await Product.countDocuments({ category: req.params.id });
  if (linkedProducts > 0) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete category with ${linkedProducts} assigned product(s). Reassign or delete those products first.`,
    });
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }
  res.json({
    success: true,
    message: 'Category deleted successfully.',
  });
});
