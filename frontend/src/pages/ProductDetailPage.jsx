import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Zap,
  Ruler,
  MapPin,
  Star,
  Check,
  ShieldCheck,
  Truck,
  RefreshCw,
  X,
} from 'lucide-react';
import api from '../services/api';
import SafeImage from '../components/SafeImage';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate } from '../utils/format';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [checkingPin, setCheckingPin] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setSelectedImage(0);
    setSelectedSize('');
    setSelectedColor('');
    setQuantity(1);
    setPincodeStatus(null);

    api
      .get(`/products/${slug}`)
      .then(({ data }) => {
        if (!mounted) return;
        const p = data.product;
        setProduct(p);
        setRelatedProducts(data.relatedProducts || []);
        setReviews(data.reviews || []);
        if (p?.colors?.length === 1) {
          setSelectedColor(p.colors[0].name);
        }
        const inStockSizes = (p?.sizes || []).filter((s) => s.stock > 0);
        if (inStockSizes.length === 1) {
          setSelectedSize(inStockSizes[0].size);
        }
      })
      .catch(() => {
        if (mounted) setProduct(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  const validateSelection = () => {
    if (!selectedSize) {
      showToast('Please select a size before proceeding.', 'error');
      return false;
    }
    if (!selectedColor) {
      showToast('Please select a colour before proceeding.', 'error');
      return false;
    }
    return true;
  };

  const handleAddToBag = async () => {
    if (!validateSelection()) return;
    await addToCart({
      product,
      size: selectedSize,
      color: selectedColor,
      quantity,
    });
  };

  const handleBuyNow = () => {
    if (!validateSelection()) return;
    if (!isAuthenticated) {
      showToast('Please sign in to proceed with express checkout.', 'info');
      navigate('/login', { state: { from: `/products/${product.slug}` } });
      return;
    }
    navigate('/checkout', {
      state: {
        directItem: {
          productId: product._id,
          product,
          size: selectedSize,
          color: selectedColor,
          quantity,
        },
      },
    });
  };

  const handleCheckPincode = async (e) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    setCheckingPin(true);
    try {
      const { data } = await api.get(`/products/check-pincode/${pincode.trim()}`);
      setPincodeStatus({ ok: true, ...data });
    } catch (err) {
      setPincodeStatus({
        ok: false,
        message: err.response?.data?.message || 'Unable to verify this PIN code.',
      });
    } finally {
      setCheckingPin(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to submit a review.', 'info');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/reviews/product/${product._id}`, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviews((prev) => [data.review, ...prev]);
      setReviewTitle('');
      setReviewComment('');
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 aspect-[4/5] bg-neutral-100 animate-pulse" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-8 bg-neutral-100 animate-pulse w-3/4" />
          <div className="h-6 bg-neutral-100 animate-pulse w-1/3" />
          <div className="h-32 bg-neutral-100 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Product Not Found</h1>
        <p className="text-sm text-neutral-500">This item may have been archived or moved.</p>
        <Link
          to="/products"
          className="inline-block px-6 py-3 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(product._id);
  const selectedSizeObj = (product.sizes || []).find((s) => s.size === selectedSize);
  const maxSelectableQty = selectedSizeObj ? Math.min(10, selectedSizeObj.stock) : 10;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumbs */}
      <nav className="text-xs text-neutral-500 mb-6 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-neutral-950">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/category/${product.category.slug}`} className="hover:text-neutral-950">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-neutral-900 font-medium truncate">{product.name}</span>
      </nav>

      {/* Product Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {product.images?.length > 1 && (
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:w-20 shrink-0">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 sm:w-20 aspect-[3/4] overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === idx ? 'border-neutral-950' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 aspect-[3/4] bg-neutral-100 overflow-hidden relative">
            <SafeImage
              src={product.images?.[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover object-top"
            />
            {product.discountPercent > 0 && (
              <span className="absolute top-4 left-4 bg-red-700 text-white text-xs font-bold uppercase tracking-wider px-3 py-1">
                {product.discountPercent}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Right: Product Purchase Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs text-neutral-500 uppercase tracking-widest mb-1.5">
              <span>{product.category?.name || 'NEW AURA'}</span>
              <span>SKU: {product.sku}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-950">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-2.5">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-100 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.ratingAvg}</span>
              </div>
              <a href="#reviews" className="text-xs text-neutral-500 hover:underline">
                {reviews.length} Customer Review{reviews.length === 1 ? '' : 's'}
              </a>
            </div>
          </div>

          {/* Pricing */}
          <div className="border-y border-neutral-200 py-4">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-neutral-950">
                {formatCurrency(product.sellingPrice)}
              </span>
              {product.mrp > product.sellingPrice && (
                <>
                  <span className="text-base text-neutral-400 line-through">
                    MRP {formatCurrency(product.mrp)}
                  </span>
                  <span className="text-xs font-bold text-red-700 uppercase">
                    ({product.discountPercent}% OFF)
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Inclusive of all taxes</p>
          </div>

          {/* Colour Selection */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="font-bold uppercase tracking-wider">
                Colour: <span className="text-neutral-600 font-medium">{selectedColor || 'Select'}</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {(product.colors || []).map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`inline-flex items-center gap-2 px-3 py-2 border text-xs font-semibold transition-all ${
                      active
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-neutral-300 text-neutral-800 hover:border-neutral-950'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-neutral-300"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="font-bold uppercase tracking-wider">
                Select Size: <span className="text-neutral-600 font-medium">{selectedSize || 'Choose'}</span>
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-neutral-700 hover:text-red-700 font-semibold underline underline-offset-4"
              >
                <Ruler className="w-3.5 h-3.5" />
                Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(product.sizes || []).map((s) => {
                const out = s.stock <= 0;
                const active = selectedSize === s.size;
                return (
                  <button
                    key={s.size}
                    disabled={out}
                    onClick={() => {
                      setSelectedSize(s.size);
                      setQuantity(1);
                    }}
                    className={`min-w-[52px] px-3.5 py-2.5 border text-xs font-bold transition-all ${
                      out
                        ? 'border-neutral-200 text-neutral-300 line-through cursor-not-allowed bg-neutral-50'
                        : active
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-neutral-300 text-neutral-900 hover:border-neutral-950'
                    }`}
                  >
                    {s.size}
                  </button>
                );
              })}
            </div>
            {selectedSizeObj && selectedSizeObj.stock <= 5 && selectedSizeObj.stock > 0 && (
              <p className="text-xs text-amber-700 font-semibold mt-2">
                Hurry — only {selectedSizeObj.stock} left in size {selectedSize}!
              </p>
            )}
          </div>

          {/* Quantity + Action Buttons */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-neutral-300">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-bold hover:bg-neutral-100"
                >
                  −
                </button>
                <span className="px-4 text-sm font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(maxSelectableQty, q + 1))}
                  className="px-3.5 py-2.5 text-sm font-bold hover:bg-neutral-100"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToBag}
                disabled={product.totalStock === 0}
                className="flex-1 py-3 bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-xs font-extrabold uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {product.totalStock === 0 ? 'Out of Stock' : 'Add to Bag'}
              </button>

              <button
                onClick={() => toggleWishlist(product._id)}
                className={`p-3 border transition-colors ${
                  isWishlisted
                    ? 'border-neutral-950 bg-neutral-950 text-red-500'
                    : 'border-neutral-300 text-neutral-800 hover:border-neutral-950'
                }`}
                aria-label="Save to Wishlist"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500' : ''}`} />
              </button>
            </div>

            <button
              onClick={handleBuyNow}
              disabled={product.totalStock === 0}
              className="w-full py-3.5 border-2 border-neutral-950 text-neutral-950 hover:bg-neutral-950 hover:text-white disabled:opacity-40 text-xs font-extrabold uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </button>
          </div>

          {/* Delivery PIN Code Checker */}
          <div className="bg-neutral-50 border border-neutral-200 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <MapPin className="w-4 h-4 text-neutral-700" />
              Check Delivery Availability
            </div>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN code (e.g. 400050)"
                className="flex-1 border border-neutral-300 bg-white px-3 py-2 text-xs focus:border-neutral-950 outline-none"
              />
              <button
                type="submit"
                disabled={checkingPin}
                className="px-4 py-2 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
              >
                {checkingPin ? '...' : 'Check'}
              </button>
            </form>
            {pincodeStatus && (
              <div
                className={`text-xs flex items-start gap-2 pt-1 ${
                  pincodeStatus.ok ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {pincodeStatus.ok && <Check className="w-4 h-4 shrink-0 mt-0.5" />}
                <div>
                  <p className="font-semibold">{pincodeStatus.message}</p>
                  {pincodeStatus.estimatedDeliveryText && (
                    <p className="text-neutral-600 mt-0.5">{pincodeStatus.estimatedDeliveryText}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Description & Specs */}
          <div className="space-y-4 pt-2">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] mb-2">
                Editorial Overview
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">{product.description}</p>
            </div>

            {product.specifications && (
              <div className="border-t border-neutral-200 pt-4">
                <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] mb-3">
                  Specifications
                </h3>
                <dl className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                  {Object.entries(product.specifications).map(([key, val]) =>
                    val ? (
                      <div key={key} className="border-b border-neutral-100 pb-2">
                        <dt className="text-neutral-400 uppercase tracking-wider text-[10px]">{key}</dt>
                        <dd className="font-semibold text-neutral-900 mt-0.5">{val}</dd>
                      </div>
                    ) : null
                  )}
                </dl>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] text-neutral-600">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-neutral-900 shrink-0" /> Free Shipping ₹999+
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-neutral-900 shrink-0" /> 30-Day Returns
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-neutral-900 shrink-0" /> COD Available
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section id="reviews" className="mt-16 pt-12 border-t border-neutral-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-xl font-extrabold tracking-tight">CUSTOMER REVIEWS</h2>
            <div className="bg-neutral-50 border border-neutral-200 p-5">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold">{product.ratingAvg}</span>
                <span className="text-sm text-neutral-500">/ 5.0</span>
              </div>
              <p className="text-xs text-neutral-500 mt-1">
                Based on {reviews.length} verified review{reviews.length === 1 ? '' : 's'}
              </p>
            </div>

            <form onSubmit={handleReviewSubmit} className="border border-neutral-200 p-5 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider">Write a Review</h3>
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setReviewRating(r)}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          r <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Headline (e.g. Great heavyweight cotton)"
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-950 outline-none"
              />
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your thoughts on fit, fabric, and finish..."
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-950 outline-none"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800"
              >
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {reviews.length === 0 ? (
              <div className="border border-neutral-200 p-8 text-center text-xs text-neutral-500">
                No reviews yet. Be the first to review this piece!
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="border border-neutral-200 p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-neutral-950 text-white text-[11px] font-bold px-2 py-0.5">
                        {rev.rating} <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      </span>
                      <span className="text-sm font-bold">{rev.title || 'Verified Style Review'}</span>
                    </div>
                    <span className="text-[11px] text-neutral-400">{formatDate(rev.createdAt)}</span>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">{rev.comment}</p>
                  <div className="flex items-center gap-2 text-[11px] text-neutral-500 pt-1">
                    <span className="font-semibold text-neutral-800">{rev.userName}</span>
                    {rev.isVerifiedPurchase && (
                      <span className="text-emerald-700 font-semibold">• Verified Buyer</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-neutral-200">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-6">YOU MAY ALSO LIKE</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp._id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-sm font-extrabold uppercase tracking-widest">NEW AURA Size Guide</h3>
              <button onClick={() => setSizeGuideOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-neutral-500">
              Garment measurements in inches. For oversized styles, take your usual size for the intended relaxed drape.
            </p>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-100 text-left">
                  <th className="p-2.5 border border-neutral-200">Size</th>
                  <th className="p-2.5 border border-neutral-200">Chest (in)</th>
                  <th className="p-2.5 border border-neutral-200">Length (in)</th>
                  <th className="p-2.5 border border-neutral-200">Waist (in)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['S', '40"', '27.5"', '28-30"'],
                  ['M', '42"', '28.5"', '30-32"'],
                  ['L', '44"', '29.5"', '32-34"'],
                  ['XL', '46"', '30.5"', '34-36"'],
                  ['XXL', '48"', '31.5"', '36-38"'],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="p-2.5 border border-neutral-200 font-bold">{row[0]}</td>
                    <td className="p-2.5 border border-neutral-200">{row[1]}</td>
                    <td className="p-2.5 border border-neutral-200">{row[2]}</td>
                    <td className="p-2.5 border border-neutral-200">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
