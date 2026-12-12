import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import SafeImage from './SafeImage';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';

export default function ProductCard({ product }) {
  const { wishlistIds, toggleWishlist, addToCart } = useCart();
  const [quickSizeOpen, setQuickSizeOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const isWishlisted = wishlistIds.includes(product._id);
  const availableSizes = (product.sizes || []).filter((s) => s.stock > 0);
  const primaryImage = product.images?.[0];
  const hoverImage = product.images?.[1] || primaryImage;
  const defaultColor = product.colors?.[0]?.name || 'Default';

  const handleQuickAdd = async (e, size) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    await addToCart({
      product,
      size,
      color: defaultColor,
      quantity: 1,
    });
    setAdding(false);
    setQuickSizeOpen(false);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product._id);
  };

  return (
    <div className="group flex flex-col bg-white">
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-100 mb-3">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <SafeImage
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
          {hoverImage && hoverImage !== primaryImage && (
            <SafeImage
              src={hoverImage}
              alt={`${product.name} alternate view`}
              className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.discountPercent > 0 && (
            <span className="bg-red-700 text-white text-[10px] font-bold tracking-wider uppercase px-2 py-0.5">
              {product.discountPercent}% OFF
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-neutral-950 text-white text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5">
              NEW
            </span>
          )}
          {product.totalStock === 0 && (
            <span className="bg-neutral-800/90 text-white text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5">
              SOLD OUT
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-sm ${
            isWishlisted
              ? 'bg-neutral-950 text-red-500'
              : 'bg-white/90 text-neutral-800 hover:bg-neutral-950 hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500' : ''}`} />
        </button>

        {/* Quick Add Overlay */}
        {product.totalStock > 0 && (
          <div className="absolute inset-x-0 bottom-0 p-2.5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            {!quickSizeOpen ? (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (availableSizes.length === 1) {
                    handleQuickAdd(e, availableSizes[0].size);
                  } else {
                    setQuickSizeOpen(true);
                  }
                }}
                className="w-full py-2.5 bg-white/95 hover:bg-neutral-950 hover:text-white text-neutral-950 text-xs font-bold tracking-[0.14em] uppercase flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Quick Add
              </button>
            ) : (
              <div
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                className="bg-white/95 backdrop-blur-md p-2.5 shadow-lg border border-neutral-200"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                    Select Size
                  </span>
                  <button
                    onClick={() => setQuickSizeOpen(false)}
                    className="text-[10px] text-neutral-400 hover:text-neutral-900 uppercase font-semibold"
                  >
                    Close
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {product.sizes.map((s) => (
                    <button
                      key={s.size}
                      disabled={s.stock <= 0 || adding}
                      onClick={(e) => handleQuickAdd(e, s.size)}
                      className={`px-2 py-1 text-[11px] font-semibold border transition-colors ${
                        s.stock > 0
                          ? 'border-neutral-300 text-neutral-900 hover:bg-neutral-950 hover:text-white hover:border-neutral-950'
                          : 'border-neutral-200 text-neutral-300 line-through cursor-not-allowed'
                      }`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500 uppercase tracking-wider mb-1">
          <span className="truncate">{product.category?.name || 'Menswear'}</span>
          {product.ratingAvg > 0 && (
            <span className="inline-flex items-center gap-0.5 text-neutral-700 font-semibold shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {product.ratingAvg}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="text-sm font-semibold text-neutral-950 hover:underline underline-offset-4 line-clamp-1 mb-1.5"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-sm font-bold text-neutral-950">
            {formatCurrency(product.sellingPrice)}
          </span>
          {product.mrp > product.sellingPrice && (
            <span className="text-xs text-neutral-400 line-through">
              {formatCurrency(product.mrp)}
            </span>
          )}
        </div>

        {/* Available sizes summary */}
        {availableSizes.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap mt-auto">
            {availableSizes.slice(0, 5).map((s) => (
              <span
                key={s.size}
                className="text-[10px] font-medium text-neutral-500 border border-neutral-200 px-1.5 py-0.5"
              >
                {s.size}
              </span>
            ))}
            {availableSizes.length > 5 && (
              <span className="text-[10px] text-neutral-400">+{availableSizes.length - 5}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
