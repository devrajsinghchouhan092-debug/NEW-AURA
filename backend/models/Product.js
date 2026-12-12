const mongoose = require('mongoose');

const sizeStockSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      required: true,
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

const colorOptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    hex: {
      type: String,
      required: true,
      trim: true,
      default: '#111111',
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [160, 'Product name cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
      index: true,
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [1, 'Selling price must be positive'],
      index: true,
    },
    mrp: {
      type: Number,
      required: [true, 'MRP is required'],
      min: [1, 'MRP must be positive'],
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 95,
      index: true,
    },
    images: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one product image is required',
      },
    },
    sizes: {
      type: [sizeStockSchema],
      default: [],
    },
    totalStock: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    colors: {
      type: [colorOptionSchema],
      default: [{ name: 'Obsidian Black', hex: '#141414' }],
    },
    specifications: {
      fabric: { type: String, default: '100% Combed Ring-Spun Cotton' },
      fit: { type: String, default: 'Relaxed Contemporary Fit' },
      sleeve: { type: String, default: 'Half Sleeve' },
      neck: { type: String, default: 'Crew Neck' },
      care: { type: String, default: 'Machine wash cold, gentle cycle' },
      origin: { type: String, default: 'Made in India' },
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
      index: true,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
      index: true,
    },
    isTrending: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    salesCount: {
      type: Number,
      default: 0,
      index: true,
    },
    ratingAvg: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text', sku: 'text' });

productSchema.pre('validate', function (next) {
  if (this.mrp < this.sellingPrice) {
    this.mrp = this.sellingPrice;
  }
  if (this.mrp > 0) {
    this.discountPercent = Math.round(((this.mrp - this.sellingPrice) / this.mrp) * 100);
  } else {
    this.discountPercent = 0;
  }
  if (Array.isArray(this.sizes)) {
    this.totalStock = this.sizes.reduce((sum, s) => sum + (Number(s.stock) || 0), 0);
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
