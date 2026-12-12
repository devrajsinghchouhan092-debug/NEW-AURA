const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Banner = require('../models/Banner');
const Coupon = require('../models/Coupon');
const WebsiteSettings = require('../models/WebsiteSettings');
const MediaAsset = require('../models/MediaAsset');
const Address = require('../models/Address');
const Order = require('../models/Order');
const Review = require('../models/Review');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');

async function seedDatabase({ force = false } = {}) {
  const existingCategories = await Category.countDocuments();
  if (existingCategories > 0 && !force) {
    return { seeded: false, message: 'Database already populated.' };
  }

  if (force) {
    await Promise.all([
      Category.deleteMany({}),
      Product.deleteMany({}),
      Banner.deleteMany({}),
      Coupon.deleteMany({}),
      WebsiteSettings.deleteMany({}),
      MediaAsset.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
      Address.deleteMany({}),
    ]);
  }

  // 1. Admin & Demo Customer
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@newaura.in').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'NewAura@Admin2026';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      fullName: process.env.ADMIN_NAME || 'New Aura Admin',
      email: adminEmail,
      mobile: process.env.ADMIN_MOBILE || '9876543210',
      passwordHash: await User.hashPassword(adminPassword),
      role: 'admin',
      isActive: true,
    });
  }

  const demoCustomers = [
    {
      fullName: 'Arjun Mehta',
      email: 'arjun@newaura.in',
      mobile: '9820112233',
      password: 'Customer@123',
    },
    {
      fullName: 'Rohan Kapoor',
      email: 'rohan@newaura.in',
      mobile: '9811223344',
      password: 'Customer@123',
    },
    {
      fullName: 'Kabir Sharma',
      email: 'kabir@newaura.in',
      mobile: '9900112233',
      password: 'Customer@123',
    },
  ];

  const createdCustomers = [];
  for (const c of demoCustomers) {
    let u = await User.findOne({ email: c.email });
    if (!u) {
      u = await User.create({
        fullName: c.fullName,
        email: c.email,
        mobile: c.mobile,
        passwordHash: await User.hashPassword(c.password),
        role: 'customer',
        isActive: true,
      });
    }
    createdCustomers.push(u);
  }

  // 2. Website Settings
  await WebsiteSettings.findOneAndUpdate(
    { key: 'default' },
    {
      key: 'default',
      brandName: 'NEW AURA',
      tagline: 'Contemporary Men’s Fashion & Urban Streetwear',
      announcementText: 'NEW SEASON, NEW STYLE | EXTRA 10% OFF ON YOUR FIRST ORDER — USE CODE: AURA10',
      announcementActive: true,
      announcementLink: '/products?sort=newest',
      contactEmail: 'care@newaura.in',
      contactPhone: '+91 80 4568 9200',
      contactAddress: 'New Aura Studio, 100 Feet Road, Indiranagar, Bengaluru 560038, India',
      freeShippingThreshold: 999,
      defaultShippingCharge: 79,
      footerAbout:
        'NEW AURA crafts elevated everyday menswear—uniting heavyweight organic fabrics, relaxed streetwear silhouettes, and contemporary tailoring for those who never follow the ordinary.',
      socialLinks: {
        instagram: 'https://instagram.com/newaura.official',
        twitter: 'https://x.com/newaura_in',
        facebook: 'https://facebook.com/newauraofficial',
        youtube: 'https://youtube.com/@newaura',
      },
      promoStrip: {
        badge: 'LIMITED SEASON DROP',
        title: 'ELEVATE YOUR EVERYDAY ROTATION',
        subtitle: 'Free express shipping above ₹999 • 30-day hassle-free exchanges • Cash on Delivery available',
      },
    },
    { upsert: true, new: true }
  );

  // 3. Seed Media Library Assets
  const seedImages = [
    { title: 'Hero Editorial Camel & Denim', url: '/uploads/seed/hero-1.jpg', folder: 'banners' },
    { title: 'Hero Denim Jacket Layer', url: '/uploads/seed/hero-2.jpg', folder: 'banners' },
    { title: 'Streetwear Architectural Look', url: '/uploads/seed/street-model-1.jpg', folder: 'banners' },
    { title: 'Urban Streetwear Jacket', url: '/uploads/seed/street-model-2.jpg', folder: 'banners' },
    { title: 'Denim & Printed Shirt Promo', url: '/uploads/seed/promo-1.jpg', folder: 'banners' },
    { title: 'Essential White Crewneck Tee', url: '/uploads/seed/tee-model-2.jpg', folder: 'products' },
    { title: 'Graphic Statement Sand Tee', url: '/uploads/seed/tee-model-1.jpg', folder: 'products' },
    { title: 'Matte Black Streetwear Tee', url: '/uploads/seed/tee-2.jpg', folder: 'products' },
    { title: 'Crimson Street Hoodie', url: '/uploads/seed/hoodie-model.jpg', folder: 'products' },
    { title: 'Heather Knit & Denim Pack', url: '/uploads/seed/hoodie-1.jpg', folder: 'products' },
    { title: 'Checkered Flannel Shirt', url: '/uploads/seed/mens-shirts-1.webp', folder: 'products' },
    { title: 'Plaid Crimson Overshirt', url: '/uploads/seed/mens-shirts-3.webp', folder: 'products' },
    { title: 'Botanical Resort Shirt', url: '/uploads/seed/mens-shirts-4.webp', folder: 'products' },
    { title: 'Raw Selvedge Denim Trio', url: '/uploads/seed/jeans-1.jpg', folder: 'products' },
    { title: 'Court High-Top Sneakers', url: '/uploads/seed/mens-shoes-1.webp', folder: 'products' },
    { title: 'Monochrome Runner Sneakers', url: '/uploads/seed/mens-shoes-3.webp', folder: 'products' },
    { title: 'Leather Strap Chronograph', url: '/uploads/seed/mens-watches-1.webp', folder: 'products' },
    { title: 'Obsidian Dial Timepiece', url: '/uploads/seed/mens-watches-3.webp', folder: 'products' },
    { title: 'Matte Acetate Wayfarers', url: '/uploads/seed/sunglasses-1.webp', folder: 'products' },
  ];

  await MediaAsset.insertMany(
    seedImages.map((img) => ({
      ...img,
      mimeType: img.url.endsWith('.webp') ? 'image/webp' : 'image/jpeg',
      uploadedBy: admin._id,
    }))
  );

  // 4. Categories (8 required categories)
  const categoryDefs = [
    {
      name: 'Oversized T-Shirts',
      slug: 'oversized-t-shirts',
      description: 'Heavyweight 260 GSM drop-shoulder tees engineered for structured drape.',
      image: '/uploads/seed/tee-model-2.jpg',
      navGroup: 'T-Shirts',
      displayOrder: 1,
    },
    {
      name: 'Graphic T-Shirts',
      slug: 'graphic-t-shirts',
      description: 'Bold studio prints and contemporary typographic statements.',
      image: '/uploads/seed/tee-model-1.jpg',
      navGroup: 'T-Shirts',
      displayOrder: 2,
    },
    {
      name: 'Shirts',
      slug: 'shirts',
      description: 'Crisp cotton-linen shirts, textured checks, and resort-collar silhouettes.',
      image: '/uploads/seed/mens-shirts-1.webp',
      navGroup: 'Shirts',
      displayOrder: 3,
    },
    {
      name: 'Jeans',
      slug: 'jeans',
      description: 'Relaxed, straight, and tapered stretch denim built for daily longevity.',
      image: '/uploads/seed/jeans-1.jpg',
      navGroup: 'Bottomwear',
      displayOrder: 4,
    },
    {
      name: 'Joggers',
      slug: 'joggers',
      description: 'Utility cargo joggers and tapered fleece tracks with articulated comfort.',
      image: '/uploads/seed/street-model-1.jpg',
      navGroup: 'Bottomwear',
      displayOrder: 5,
    },
    {
      name: 'Hoodies',
      slug: 'hoodies',
      description: '420 GSM French terry & brushed fleece hoodies for effortless layering.',
      image: '/uploads/seed/hoodie-model.jpg',
      navGroup: 'Hoodies',
      displayOrder: 6,
    },
    {
      name: 'Footwear',
      slug: 'footwear',
      description: 'Clean court silhouettes, retro runners, and street-ready high-tops.',
      image: '/uploads/seed/mens-shoes-1.webp',
      navGroup: 'Footwear',
      displayOrder: 7,
    },
    {
      name: 'Accessories',
      slug: 'accessories',
      description: 'Minimalist watches, UV-400 eyewear, and everyday carry accents.',
      image: '/uploads/seed/mens-watches-1.webp',
      navGroup: 'Accessories',
      displayOrder: 8,
    },
  ];

  const categories = await Category.insertMany(categoryDefs);
  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  // 5. Products (16 curated items across all 8 categories)
  const productDefs = [
    {
      name: 'Aura Heavyweight Boxy Tee — Chalk White',
      slug: 'aura-heavyweight-boxy-tee-chalk-white',
      sku: 'NA-OT-101',
      shortDescription: '260 GSM combed cotton oversized drop-shoulder t-shirt.',
      description:
        'Cut for a contemporary boxy drape, the Aura Heavyweight Boxy Tee is knitted from 260 GSM 100% combed ring-spun cotton. Finished with a thick ribbed collar that holds its structure wear after wear.',
      category: catBySlug['oversized-t-shirts'],
      sellingPrice: 899,
      mrp: 1299,
      images: ['/uploads/seed/tee-model-2.jpg', '/uploads/seed/tee-2.jpg'],
      sizes: [
        { size: 'S', stock: 18 },
        { size: 'M', stock: 24 },
        { size: 'L', stock: 22 },
        { size: 'XL', stock: 14 },
        { size: 'XXL', stock: 8 },
      ],
      colors: [
        { name: 'Chalk White', hex: '#F5F5F4' },
        { name: 'Obsidian Black', hex: '#141414' },
      ],
      specifications: {
        fabric: '100% Combed Ring-Spun Cotton (260 GSM)',
        fit: 'Oversized Boxy Drop-Shoulder',
        sleeve: 'Half Sleeve',
        neck: 'High-Density Ribbed Crew',
        care: 'Cold machine wash, dry inside out',
        origin: 'Crafted in India',
      },
      tags: ['oversized', 'essentials', 'cotton', 'white', 'heavyweight'],
      isNewArrival: true,
      isBestSeller: true,
      isTrending: true,
      salesCount: 148,
      ratingAvg: 4.8,
      reviewCount: 2,
    },
    {
      name: 'Studio Monochrome Drop-Shoulder Tee — Jet Black',
      slug: 'studio-monochrome-drop-shoulder-tee-jet-black',
      sku: 'NA-OT-102',
      shortDescription: 'Enzyme-washed bio-finished oversized black t-shirt.',
      description:
        'A foundational piece for any modern rotation. Pre-shrunk and enzyme-washed for an ultra-smooth handfeel with deep fade-resistant jet black dye.',
      category: catBySlug['oversized-t-shirts'],
      sellingPrice: 949,
      mrp: 1399,
      images: ['/uploads/seed/tee-2.jpg', '/uploads/seed/tee-model-2.jpg'],
      sizes: [
        { size: 'S', stock: 12 },
        { size: 'M', stock: 20 },
        { size: 'L', stock: 15 },
        { size: 'XL', stock: 10 },
      ],
      colors: [
        { name: 'Jet Black', hex: '#0F0F0F' },
        { name: 'Warm Sand', hex: '#D6CFC2' },
      ],
      specifications: {
        fabric: '100% Organic Cotton (250 GSM)',
        fit: 'Oversized Relaxed Fit',
        sleeve: 'Dropped Half Sleeve',
        neck: 'Crew Neck',
        care: 'Machine wash cold with like colours',
        origin: 'Crafted in India',
      },
      tags: ['black', 'oversized', 'minimal', 'streetwear'],
      isNewArrival: false,
      isBestSeller: true,
      isTrending: true,
      salesCount: 186,
      ratingAvg: 4.9,
      reviewCount: 1,
    },
    {
      name: 'Tokyo Wave Statement Graphic Tee — Sand',
      slug: 'tokyo-wave-statement-graphic-tee-sand',
      sku: 'NA-GT-201',
      shortDescription: 'High-density water-based screen print on warm sand jersey.',
      description:
        'Inspired by neo-Tokyo street art, this relaxed graphic t-shirt pairs a breathable 240 GSM sand-beige cotton body with crisp cobalt-blue chest typography and woven hem label.',
      category: catBySlug['graphic-t-shirts'],
      sellingPrice: 1099,
      mrp: 1599,
      images: ['/uploads/seed/tee-model-1.jpg', '/uploads/seed/mens-shirts-2.webp'],
      sizes: [
        { size: 'S', stock: 10 },
        { size: 'M', stock: 16 },
        { size: 'L', stock: 18 },
        { size: 'XL', stock: 9 },
        { size: 'XXL', stock: 4 },
      ],
      colors: [
        { name: 'Warm Sand', hex: '#DDD5C7' },
        { name: 'Optic White', hex: '#FFFFFF' },
      ],
      specifications: {
        fabric: '100% Combed Cotton (240 GSM)',
        fit: 'Relaxed Street Fit',
        sleeve: 'Half Sleeve',
        neck: 'Crew Neck',
        care: 'Do not iron directly on print',
        origin: 'Crafted in India',
      },
      tags: ['graphic', 'streetwear', 'sand', 'print'],
      isNewArrival: true,
      isBestSeller: false,
      isTrending: true,
      salesCount: 92,
      ratingAvg: 4.7,
      reviewCount: 1,
    },
    {
      name: 'Cyber Vector Monochrome Graphic Tee',
      slug: 'cyber-vector-monochrome-graphic-tee',
      sku: 'NA-GT-202',
      shortDescription: 'Architectural line-art graphic tee in crisp pure white.',
      description:
        'Precision geometric line art printed over soft single-jersey cotton. Designed for sharp contrast under open overshirts and denim jackets.',
      category: catBySlug['graphic-t-shirts'],
      sellingPrice: 999,
      mrp: 1499,
      images: ['/uploads/seed/mens-shirts-2.webp', '/uploads/seed/tee-model-1.jpg'],
      sizes: [
        { size: 'S', stock: 8 },
        { size: 'M', stock: 14 },
        { size: 'L', stock: 12 },
        { size: 'XL', stock: 6 },
      ],
      colors: [{ name: 'Pure White', hex: '#FAFAFA' }],
      specifications: {
        fabric: '100% Cotton Single Jersey (220 GSM)',
        fit: 'Regular Modern Fit',
        sleeve: 'Half Sleeve',
        neck: 'Contrast Rib Crew',
        care: 'Machine wash cold',
        origin: 'Crafted in India',
      },
      tags: ['graphic', 'white', 'monochrome'],
      isNewArrival: true,
      isBestSeller: false,
      isTrending: false,
      salesCount: 64,
      ratingAvg: 4.6,
      reviewCount: 0,
    },
    {
      name: 'Nordic Grid Yarn-Dyed Flannel Shirt',
      slug: 'nordic-grid-yarn-dyed-flannel-shirt',
      sku: 'NA-SH-301',
      shortDescription: 'Brushed twill check shirt with horn-finish buttons.',
      description:
        'Woven from double-brushed yarn-dyed cotton twill for a soft structured silhouette. Wear buttoned up for smart-casual evenings or layered open over a white heavyweight tee.',
      category: catBySlug['shirts'],
      sellingPrice: 1599,
      mrp: 2299,
      images: ['/uploads/seed/mens-shirts-1.webp', '/uploads/seed/mens-shirts-3.webp'],
      sizes: [
        { size: 'S', stock: 9 },
        { size: 'M', stock: 15 },
        { size: 'L', stock: 16 },
        { size: 'XL', stock: 11 },
      ],
      colors: [
        { name: 'Cobalt Check', hex: '#3B6EA5' },
        { name: 'Crimson Tartan', hex: '#B91C1C' },
      ],
      specifications: {
        fabric: '100% Brushed Yarn-Dyed Cotton Twill',
        fit: 'Tailored Contemporary Fit',
        sleeve: 'Full Sleeve with Adjustable Cuffs',
        neck: 'Spread Collar',
        care: 'Gentle machine wash',
        origin: 'Crafted in India',
      },
      tags: ['shirt', 'check', 'flannel', 'casual'],
      isNewArrival: false,
      isBestSeller: true,
      isTrending: true,
      salesCount: 124,
      ratingAvg: 4.7,
      reviewCount: 1,
    },
    {
      name: 'Riviera Botanical Resort Collar Shirt',
      slug: 'riviera-botanical-resort-collar-shirt',
      sku: 'NA-SH-302',
      shortDescription: 'Breezy Cuban-collar cotton-viscose holiday shirt.',
      description:
        'Effortless warm-weather sophistication. Crafted in a featherweight cotton-viscose weave with a relaxed Camp collar and coastal indigo botanical motif.',
      category: catBySlug['shirts'],
      sellingPrice: 1399,
      mrp: 1999,
      images: ['/uploads/seed/mens-shirts-4.webp', '/uploads/seed/promo-1.jpg'],
      sizes: [
        { size: 'S', stock: 7 },
        { size: 'M', stock: 12 },
        { size: 'L', stock: 14 },
        { size: 'XL', stock: 8 },
      ],
      colors: [{ name: 'Indigo Botanical', hex: '#1E3A5F' }],
      specifications: {
        fabric: '65% Cotton, 35% Breathable Viscose',
        fit: 'Relaxed Resort Fit',
        sleeve: 'Half Sleeve',
        neck: 'Camp / Cuban Collar',
        care: 'Cold gentle wash, steam press',
        origin: 'Crafted in India',
      },
      tags: ['shirt', 'resort', 'summer', 'printed'],
      isNewArrival: true,
      isBestSeller: false,
      isTrending: true,
      salesCount: 77,
      ratingAvg: 4.6,
      reviewCount: 0,
    },
    {
      name: 'Heritage Indigo Selvedge Relaxed Jeans',
      slug: 'heritage-indigo-selvedge-relaxed-jeans',
      sku: 'NA-JN-401',
      shortDescription: '12.5 oz comfort-stretch straight-tapered denim.',
      description:
        'Engineered for structure without stiffness, these 12.5 oz indigo jeans blend authentic ring-spun cotton denim with 2% elastane recovery.',
      category: catBySlug['jeans'],
      sellingPrice: 2199,
      mrp: 2999,
      images: ['/uploads/seed/jeans-1.jpg', '/uploads/seed/hero-1.jpg'],
      sizes: [
        { size: '28', stock: 8 },
        { size: '30', stock: 16 },
        { size: '32', stock: 20 },
        { size: '34', stock: 14 },
        { size: '36', stock: 7 },
      ],
      colors: [
        { name: 'Deep Indigo', hex: '#1F2A44' },
        { name: 'Carbon Black', hex: '#18181B' },
      ],
      specifications: {
        fabric: '98% Cotton, 2% Elastane (12.5 oz Denim)',
        fit: 'Relaxed Tapered Fit',
        sleeve: 'Full Length',
        neck: 'Mid-Rise 5-Pocket',
        care: 'Wash sparingly inside out in cold water',
        origin: 'Crafted in India',
      },
      tags: ['jeans', 'denim', 'indigo', 'bottomwear'],
      isNewArrival: false,
      isBestSeller: true,
      isTrending: true,
      salesCount: 165,
      ratingAvg: 4.8,
      reviewCount: 1,
    },
    {
      name: 'Washed Ice-Denim Trucker & Jean Edit',
      slug: 'washed-ice-denim-trucker-jean-edit',
      sku: 'NA-JN-402',
      shortDescription: 'Vintage stonewashed straight-fit urban denim.',
      description:
        'Classic heritage wash achieved with low-water ozone finishing. Pairs seamlessly with monochrome tees and suede sneakers.',
      category: catBySlug['jeans'],
      sellingPrice: 2399,
      mrp: 3299,
      images: ['/uploads/seed/hero-2.jpg', '/uploads/seed/jeans-1.jpg'],
      sizes: [
        { size: '30', stock: 10 },
        { size: '32', stock: 14 },
        { size: '34', stock: 9 },
        { size: '36', stock: 5 },
      ],
      colors: [{ name: 'Vintage Sky Wash', hex: '#7FA3C2' }],
      specifications: {
        fabric: '100% Rigid Ring-Spun Cotton Denim',
        fit: 'Straight Relaxed Fit',
        sleeve: 'Full Length',
        neck: 'Button Fly',
        care: 'Machine wash cold',
        origin: 'Crafted in India',
      },
      tags: ['denim', 'vintage', 'jeans'],
      isNewArrival: true,
      isBestSeller: false,
      isTrending: false,
      salesCount: 53,
      ratingAvg: 4.5,
      reviewCount: 0,
    },
    {
      name: 'Apex Articulated Chino Joggers — Terracotta',
      slug: 'apex-articulated-chino-joggers-terracotta',
      sku: 'NA-JG-501',
      shortDescription: 'Tailored cotton-twill joggers with concealed drawstring.',
      description:
        'Bridging smart tailoring and athletic ease, the Apex Joggers feature tapered ankles, reinforced knee darts, and breathable stretch twill.',
      category: catBySlug['joggers'],
      sellingPrice: 1499,
      mrp: 2199,
      images: ['/uploads/seed/street-model-1.jpg', '/uploads/seed/hero-1.jpg'],
      sizes: [
        { size: 'S', stock: 10 },
        { size: 'M', stock: 18 },
        { size: 'L', stock: 15 },
        { size: 'XL', stock: 9 },
      ],
      colors: [
        { name: 'Warm Rust', hex: '#9A5B25' },
        { name: 'Slate Charcoal', hex: '#374151' },
      ],
      specifications: {
        fabric: '97% Combed Twill Cotton, 3% Spandex',
        fit: 'Tapered Slim-Relaxed',
        sleeve: 'Ankle Tapered',
        neck: 'Elasticated Waistband',
        care: 'Machine wash cold',
        origin: 'Crafted in India',
      },
      tags: ['joggers', 'chinos', 'streetwear', 'bottomwear'],
      isNewArrival: true,
      isBestSeller: true,
      isTrending: true,
      salesCount: 132,
      ratingAvg: 4.7,
      reviewCount: 1,
    },
    {
      name: 'Stealth Heavyweight Fleece Joggers',
      slug: 'stealth-heavyweight-fleece-joggers',
      sku: 'NA-JG-502',
      shortDescription: '360 GSM loop-back French terry lounge & street joggers.',
      description:
        'Minimalist everyday joggers constructed from dense 360 GSM French terry with zippered side pockets and matte metal aglets.',
      category: catBySlug['joggers'],
      sellingPrice: 1299,
      mrp: 1799,
      images: ['/uploads/seed/joggers-model-1.jpg', '/uploads/seed/street-model-1.jpg'],
      sizes: [
        { size: 'S', stock: 4 },
        { size: 'M', stock: 12 },
        { size: 'L', stock: 10 },
        { size: 'XL', stock: 3 },
      ],
      colors: [{ name: 'Obsidian Black', hex: '#121212' }],
      specifications: {
        fabric: '100% Cotton French Terry (360 GSM)',
        fit: 'Relaxed Tapered Fit',
        sleeve: 'Ribbed Cuff',
        neck: 'Drawcord Waist',
        care: 'Cold wash gentle',
        origin: 'Crafted in India',
      },
      tags: ['joggers', 'fleece', 'black'],
      isNewArrival: false,
      isBestSeller: false,
      isTrending: false,
      salesCount: 81,
      ratingAvg: 4.5,
      reviewCount: 0,
    },
    {
      name: 'Crimson Drop Heavyweight Pullover Hoodie',
      slug: 'crimson-drop-heavyweight-pullover-hoodie',
      sku: 'NA-HD-601',
      shortDescription: '420 GSM double-lined hood streetwear sweatshirt.',
      description:
        'Command attention in our signature heavyweight fleece hoodie. Features a structured double-layered hood, kangaroo pocket, and boxy drop shoulders.',
      category: catBySlug['hoodies'],
      sellingPrice: 2299,
      mrp: 3199,
      images: ['/uploads/seed/hoodie-model.jpg', '/uploads/seed/street-model-2.jpg'],
      sizes: [
        { size: 'S', stock: 8 },
        { size: 'M', stock: 14 },
        { size: 'L', stock: 12 },
        { size: 'XL', stock: 7 },
      ],
      colors: [
        { name: 'Crimson Red', hex: '#C81E2B' },
        { name: 'Obsidian Black', hex: '#141414' },
      ],
      specifications: {
        fabric: '80% Combed Cotton, 20% Recycled Poly Fleece (420 GSM)',
        fit: 'Oversized Boxy Fit',
        sleeve: 'Full Drop Sleeve',
        neck: 'Double-Lined Hood',
        care: 'Gentle cold wash, flat dry',
        origin: 'Crafted in India',
      },
      tags: ['hoodie', 'streetwear', 'heavyweight', 'winter'],
      isNewArrival: true,
      isBestSeller: true,
      isTrending: true,
      salesCount: 156,
      ratingAvg: 4.9,
      reviewCount: 1,
    },
    {
      name: 'Kinetic Dual-Tone Utility Parka Hoodie',
      slug: 'kinetic-dual-tone-utility-parka-hoodie',
      sku: 'NA-HD-602',
      shortDescription: 'Fleece-lined weather-resistant streetwear layer.',
      description:
        'Engineered for urban transit with a water-repellent matte shell and warm mustard brushed-fleece interior.',
      category: catBySlug['hoodies'],
      sellingPrice: 2899,
      mrp: 3999,
      images: ['/uploads/seed/street-model-2.jpg', '/uploads/seed/hoodie-1.jpg'],
      sizes: [
        { size: 'M', stock: 9 },
        { size: 'L', stock: 11 },
        { size: 'XL', stock: 5 },
      ],
      colors: [{ name: 'Black / Ochre', hex: '#1F1F1F' }],
      specifications: {
        fabric: 'Matte Nylon Shell with Brushed Fleece Lining',
        fit: 'Relaxed Layering Fit',
        sleeve: 'Full Sleeve',
        neck: 'Storm Hood',
        care: 'Spot clean or gentle machine wash',
        origin: 'Crafted in India',
      },
      tags: ['hoodie', 'jacket', 'outerwear', 'streetwear'],
      isNewArrival: true,
      isBestSeller: false,
      isTrending: true,
      salesCount: 68,
      ratingAvg: 4.7,
      reviewCount: 0,
    },
    {
      name: 'Aura Court High-Top Heritage Sneakers',
      slug: 'aura-court-high-top-heritage-sneakers',
      sku: 'NA-FW-701',
      shortDescription: 'Full-grain leather upper with cushioned EVA cupsole.',
      description:
        'Classic basketball-inspired high-tops updated with perforated toe boxes, padded ankle collars, and high-grip vulcanized rubber outsoles.',
      category: catBySlug['footwear'],
      sellingPrice: 3499,
      mrp: 4999,
      images: ['/uploads/seed/mens-shoes-1.webp', '/uploads/seed/mens-shoes-4.webp'],
      sizes: [
        { size: 'UK 7', stock: 6 },
        { size: 'UK 8', stock: 12 },
        { size: 'UK 9', stock: 14 },
        { size: 'UK 10', stock: 9 },
        { size: 'UK 11', stock: 4 },
      ],
      colors: [{ name: 'Crimson / Optic White', hex: '#B91C1C' }],
      specifications: {
        fabric: 'Full-Grain Synthetic & Genuine Leather Panels',
        fit: 'True to UK Size',
        sleeve: 'High-Top Profile',
        neck: 'Padded Ankle Collar',
        care: 'Wipe with damp microfiber cloth',
        origin: 'Crafted in India',
      },
      tags: ['sneakers', 'footwear', 'high-top', 'streetwear'],
      isNewArrival: false,
      isBestSeller: true,
      isTrending: true,
      salesCount: 112,
      ratingAvg: 4.8,
      reviewCount: 1,
    },
    {
      name: 'Strider Mesh & Suede Retro Runners',
      slug: 'strider-mesh-suede-retro-runners',
      sku: 'NA-FW-702',
      shortDescription: 'Featherweight dual-density sole street runners.',
      description:
        'Designed for all-day city miles with breathable open-cell mesh, tonal suede overlays, and shock-absorbing midsoles.',
      category: catBySlug['footwear'],
      sellingPrice: 2999,
      mrp: 4299,
      images: ['/uploads/seed/mens-shoes-3.webp', '/uploads/seed/mens-shoes-4.webp'],
      sizes: [
        { size: 'UK 7', stock: 5 },
        { size: 'UK 8', stock: 9 },
        { size: 'UK 9', stock: 11 },
        { size: 'UK 10', stock: 7 },
      ],
      colors: [{ name: 'Chalk / Charcoal', hex: '#E5E7EB' }],
      specifications: {
        fabric: 'Breathable Mesh & Suede Overlay',
        fit: 'Standard D-Width',
        sleeve: 'Low-Top Runner',
        neck: 'Cushioned Tongue',
        care: 'Dry brush suede',
        origin: 'Crafted in India',
      },
      tags: ['sneakers', 'runners', 'footwear'],
      isNewArrival: true,
      isBestSeller: false,
      isTrending: false,
      salesCount: 58,
      ratingAvg: 4.6,
      reviewCount: 0,
    },
    {
      name: 'Chrono Minimalist Leather Strap Watch',
      slug: 'chrono-minimalist-leather-strap-watch',
      sku: 'NA-AC-801',
      shortDescription: '40mm brushed stainless steel case with Japanese quartz.',
      description:
        'A refined wrist essential featuring sapphire-coated mineral glass, subtle sunburst dial markers, and a supple full-grain saddle leather strap.',
      category: catBySlug['accessories'],
      sellingPrice: 2499,
      mrp: 3699,
      images: ['/uploads/seed/mens-watches-1.webp', '/uploads/seed/mens-watches-3.webp'],
      sizes: [{ size: 'One Size', stock: 22 }],
      colors: [
        { name: 'Saddle Brown', hex: '#78350F' },
        { name: 'Obsidian Dial', hex: '#18181B' },
      ],
      specifications: {
        fabric: '316L Stainless Steel & Full-Grain Leather',
        fit: '40mm Case / 20mm Strap',
        sleeve: '3 ATM Water Resistant',
        neck: 'Japanese Quartz Movement',
        care: 'Avoid direct water submersion',
        origin: 'Designed at New Aura Studio',
      },
      tags: ['watch', 'accessories', 'leather', 'minimalist'],
      isNewArrival: false,
      isBestSeller: true,
      isTrending: true,
      salesCount: 95,
      ratingAvg: 4.8,
      reviewCount: 0,
    },
    {
      name: 'Noir Polarized Acetate Sunglasses',
      slug: 'noir-polarized-acetate-sunglasses',
      sku: 'NA-AC-802',
      shortDescription: 'Hand-finished Italian-style acetate frame with UV-400.',
      description:
        'Sculpted matte-black frames fitted with glare-cutting polarized TAC lenses and five-barrel stainless hinges. Includes microfiber pouch & hard case.',
      category: catBySlug['accessories'],
      sellingPrice: 1199,
      mrp: 1899,
      images: ['/uploads/seed/sunglasses-1.webp', '/uploads/seed/sunglasses-2.webp'],
      sizes: [{ size: 'One Size', stock: 30 }],
      colors: [{ name: 'Matte Noir', hex: '#111111' }],
      specifications: {
        fabric: 'Cellulose Acetate Frame / Polarized Lens',
        fit: 'Universal Medium-Wide Bridge',
        sleeve: '100% UV-400 Protection',
        neck: 'Spring Hinges',
        care: 'Clean with microfiber cloth',
        origin: 'Designed at New Aura Studio',
      },
      tags: ['sunglasses', 'eyewear', 'accessories'],
      isNewArrival: true,
      isBestSeller: false,
      isTrending: false,
      salesCount: 74,
      ratingAvg: 4.7,
      reviewCount: 0,
    },
  ];

  const products = await Product.insertMany(productDefs);

  // 6. Banners (Hero + Promotional Banners)
  await Banner.insertMany([
    {
      title: 'DEFINE YOUR OWN AURA.',
      subtitle: 'AUTUMN / WINTER COLLECTION 2026',
      description:
        'Discover the latest in everyday fashion. Designed for those who never follow the ordinary.',
      badge: 'NEW SEASON DROP',
      image: '/uploads/seed/hero-1.jpg',
      ctaText: 'EXPLORE COLLECTION',
      ctaLink: '/products',
      secondaryCtaText: 'SHOP NEW ARRIVALS',
      secondaryCtaLink: '/products?isNewArrival=true',
      type: 'hero',
      theme: 'dark',
      displayOrder: 1,
      isActive: true,
    },
    {
      title: 'ARCHITECTURAL STREETWEAR.',
      subtitle: 'HEAVYWEIGHT 260–420 GSM EDIT',
      description:
        'Boxy oversized silhouettes, structured French terry hoodies, and tailored cargo joggers crafted for effortless presence.',
      badge: 'TRENDING NOW',
      image: '/uploads/seed/street-model-1.jpg',
      ctaText: 'SHOP STREETWEAR',
      ctaLink: '/products?navGroup=Hoodies',
      secondaryCtaText: 'VIEW OVERSIZED TEES',
      secondaryCtaLink: '/category/oversized-t-shirts',
      type: 'hero',
      theme: 'dark',
      displayOrder: 2,
      isActive: true,
    },
    {
      title: 'THE STREETWEAR EDIT',
      subtitle: 'DROP-SHOULDER TEES & HOODIES',
      description: 'Engineered with dense organic cottons and bold studio graphics built to stand out.',
      badge: 'EDIT 01',
      image: '/uploads/seed/street-model-2.jpg',
      ctaText: 'SHOP THE EDIT',
      ctaLink: '/products?isTrending=true',
      type: 'promo',
      theme: 'dark',
      displayOrder: 1,
      isActive: true,
    },
    {
      title: 'EVERYDAY ESSENTIALS',
      subtitle: 'SHIRTS, DENIM & TAILORED JOGGERS',
      description: 'Refined fits and breathable fabrics designed for seamless desk-to-street versatility.',
      badge: 'EDIT 02',
      image: '/uploads/seed/promo-1.jpg',
      ctaText: 'SHOP ESSENTIALS',
      ctaLink: '/products?navGroup=Shirts',
      type: 'promo',
      theme: 'light',
      displayOrder: 2,
      isActive: true,
    },
    {
      title: 'YOUR STYLE. YOUR RULES.',
      subtitle: 'FOOTWEAR & STUDIO ACCESSORIES',
      description: 'Complete every silhouette with minimalist court sneakers, chronographs, and polarized eyewear.',
      badge: 'EDIT 03',
      image: '/uploads/seed/hero-2.jpg',
      ctaText: 'EXPLORE ACCESSORIES',
      ctaLink: '/products?navGroup=Footwear',
      type: 'promo',
      theme: 'accent',
      displayOrder: 3,
      isActive: true,
    },
  ]);

  // 7. Coupons
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);
  await Coupon.insertMany([
    {
      code: 'AURA10',
      description: 'Extra 10% off on orders above ₹999 (max discount ₹500)',
      discountType: 'percentage',
      discountValue: 10,
      maxDiscount: 500,
      minOrderValue: 999,
      expiresAt: nextYear,
      usageLimit: 0,
      isActive: true,
    },
    {
      code: 'STREET200',
      description: 'Flat ₹200 off on orders above ₹1,499',
      discountType: 'fixed',
      discountValue: 200,
      maxDiscount: 0,
      minOrderValue: 1499,
      expiresAt: nextYear,
      usageLimit: 500,
      isActive: true,
    },
    {
      code: 'NEWSEASON15',
      description: '15% off on orders above ₹1,999 (max discount ₹750)',
      discountType: 'percentage',
      discountValue: 15,
      maxDiscount: 750,
      minOrderValue: 1999,
      expiresAt: nextYear,
      usageLimit: 300,
      isActive: true,
    },
  ]);

  // 8. Sample Address, Orders & Reviews for Demo Customer
  const arjun = createdCustomers[0];
  const rohan = createdCustomers[1];

  await Address.create({
    user: arjun._id,
    fullName: 'Arjun Mehta',
    mobile: '9820112233',
    pincode: '400050',
    addressLine1: '402 Horizon Residency, 16th Road, Bandra West',
    addressLine2: 'Near Pali Hill',
    city: 'Mumbai',
    state: 'Maharashtra',
    landmark: 'Opposite Studio Blue',
    label: 'Home',
    isDefault: true,
  });

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  await Order.create([
    {
      orderNumber: 'NA-261208-4102',
      user: arjun._id,
      items: [
        {
          product: products[0]._id,
          name: products[0].name,
          slug: products[0].slug,
          image: products[0].images[0],
          sku: products[0].sku,
          size: 'L',
          color: 'Chalk White',
          quantity: 1,
          price: products[0].sellingPrice,
          mrp: products[0].mrp,
        },
        {
          product: products[6]._id,
          name: products[6].name,
          slug: products[6].slug,
          image: products[6].images[0],
          sku: products[6].sku,
          size: '32',
          color: 'Deep Indigo',
          quantity: 1,
          price: products[6].sellingPrice,
          mrp: products[6].mrp,
        },
      ],
      shippingAddress: {
        fullName: 'Arjun Mehta',
        mobile: '9820112233',
        pincode: '400050',
        addressLine1: '402 Horizon Residency, 16th Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
      },
      paymentMethod: 'COD',
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Pending', note: 'Order placed via COD', updatedAt: new Date(now - 6 * dayMs) },
        { status: 'Confirmed', note: 'Confirmed by warehouse', updatedAt: new Date(now - 5 * dayMs) },
        { status: 'Shipped', note: 'Dispatched via Delhivery Air', updatedAt: new Date(now - 4 * dayMs) },
        { status: 'Delivered', note: 'Delivered to customer', updatedAt: new Date(now - 2 * dayMs) },
      ],
      mrpTotal: 4298,
      subtotal: 3098,
      productDiscount: 1200,
      couponCode: 'AURA10',
      couponDiscount: 310,
      shippingCharge: 0,
      totalAmount: 2788,
      createdAt: new Date(now - 6 * dayMs),
    },
    {
      orderNumber: 'NA-261210-7741',
      user: rohan._id,
      items: [
        {
          product: products[10]._id,
          name: products[10].name,
          slug: products[10].slug,
          image: products[10].images[0],
          sku: products[10].sku,
          size: 'M',
          color: 'Crimson Red',
          quantity: 1,
          price: products[10].sellingPrice,
          mrp: products[10].mrp,
        },
      ],
      shippingAddress: {
        fullName: 'Rohan Kapoor',
        mobile: '9811223344',
        pincode: '110016',
        addressLine1: 'B-18 Hauz Khas Enclave',
        city: 'New Delhi',
        state: 'Delhi',
      },
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Shipped',
      statusHistory: [
        { status: 'Pending', note: 'Order placed via COD', updatedAt: new Date(now - 3 * dayMs) },
        { status: 'Confirmed', note: 'Confirmed', updatedAt: new Date(now - 2 * dayMs) },
        { status: 'Shipped', note: 'In transit', updatedAt: new Date(now - 1 * dayMs) },
      ],
      mrpTotal: 3199,
      subtotal: 2299,
      productDiscount: 900,
      couponCode: '',
      couponDiscount: 0,
      shippingCharge: 0,
      totalAmount: 2299,
      createdAt: new Date(now - 3 * dayMs),
    },
    {
      orderNumber: 'NA-261212-9015',
      user: arjun._id,
      items: [
        {
          product: products[12]._id,
          name: products[12].name,
          slug: products[12].slug,
          image: products[12].images[0],
          sku: products[12].sku,
          size: 'UK 9',
          color: 'Crimson / Optic White',
          quantity: 1,
          price: products[12].sellingPrice,
          mrp: products[12].mrp,
        },
      ],
      shippingAddress: {
        fullName: 'Arjun Mehta',
        mobile: '9820112233',
        pincode: '400050',
        addressLine1: '402 Horizon Residency, 16th Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
      },
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
      statusHistory: [{ status: 'Pending', note: 'Order placed via COD', updatedAt: new Date(now - 3600000) }],
      mrpTotal: 4999,
      subtotal: 3499,
      productDiscount: 1500,
      couponCode: 'STREET200',
      couponDiscount: 200,
      shippingCharge: 0,
      totalAmount: 3299,
      createdAt: new Date(now - 3600000),
    },
  ]);

  await Review.create([
    {
      product: products[0]._id,
      user: arjun._id,
      userName: 'Arjun Mehta',
      rating: 5,
      title: 'Heavyweight fabric feels genuinely luxury',
      comment:
        'The 260 GSM cotton drapes cleanly without clinging. Collar stays crisp even after three washes. Definitely ordering the jet black next.',
      isVerifiedPurchase: true,
      isApproved: true,
    },
    {
      product: products[0]._id,
      user: rohan._id,
      userName: 'Rohan Kapoor',
      rating: 5,
      title: 'Best boxy fit at this price',
      comment: 'True oversized drop-shoulder cut. Pairs cleanly with wide-leg trousers and sneakers.',
      isVerifiedPurchase: false,
      isApproved: true,
    },
    {
      product: products[6]._id,
      user: arjun._id,
      userName: 'Arjun Mehta',
      rating: 5,
      title: 'Great taper and comfortable stretch',
      comment: 'Solid denim weight with zero stiffness. Sizing is accurate.',
      isVerifiedPurchase: true,
      isApproved: true,
    },
  ]);

  await NewsletterSubscriber.findOneAndUpdate(
    { email: 'arjun@newaura.in' },
    { email: 'arjun@newaura.in', isActive: true },
    { upsert: true }
  );

  console.log('NEW AURA database seeded successfully.');
  return { seeded: true, message: 'Database seeded successfully.' };
}

module.exports = { seedDatabase };
