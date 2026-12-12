import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Tag, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import SafeImage from '../components/SafeImage';
import api from '../services/api';
import { formatCurrency } from '../utils/format';

export default function CartPage() {
  const { items, summary, updateCartItem, removeCartItem, applyCoupon } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState(summary.couponCode || '');
  const [publicCoupons, setPublicCoupons] = useState([]);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    setCouponInput(summary.couponCode || '');
  }, [summary.couponCode]);

  useEffect(() => {
    api
      .get('/coupons/public')
      .then((res) => setPublicCoupons(res.data.coupons || []))
      .catch(() => {});
  }, []);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setApplying(true);
    await applyCoupon(couponInput.trim());
    setApplying(false);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-neutral-100 mx-auto flex items-center justify-center">
          <ShoppingBag className="w-7 h-7 text-neutral-400" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-neutral-500 max-w-md mx-auto">
          Looks like you haven’t added any styles yet. Explore our latest oversized tees, hoodies, and tailored essentials.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-7 py-3.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-[0.18em] hover:bg-neutral-800"
        >
          Explore Collection <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8 border-b border-neutral-200 pb-4 flex items-baseline justify-between">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">SHOPPING BAG</h1>
        <span className="text-xs font-semibold text-neutral-500">
          {items.reduce((s, i) => s + i.quantity, 0)} Item(s)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const prod = item.product;
            if (!prod) return null;
            return (
              <div
                key={item._id}
                className="flex gap-4 sm:gap-5 border border-neutral-200 p-4 bg-white"
              >
                <Link
                  to={`/products/${prod.slug}`}
                  className="w-24 sm:w-28 aspect-[3/4] bg-neutral-100 shrink-0 overflow-hidden"
                >
                  <SafeImage
                    src={prod.images?.[0]}
                    alt={prod.name}
                    className="w-full h-full object-cover object-top"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${prod.slug}`}
                        className="text-sm sm:text-base font-bold text-neutral-950 hover:underline line-clamp-1"
                      >
                        {prod.name}
                      </Link>
                      <button
                        onClick={() => removeCartItem(item._id)}
                        className="text-neutral-400 hover:text-red-600 p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5">Colour: {item.color}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center gap-3">
                      <select
                        value={item.size}
                        onChange={(e) => updateCartItem(item._id, { size: e.target.value })}
                        className="border border-neutral-300 px-2.5 py-1 text-xs font-semibold bg-white"
                        aria-label="Select size"
                      >
                        {(prod.sizes || []).map((s) => (
                          <option key={s.size} value={s.size} disabled={s.stock <= 0}>
                            Size: {s.size} {s.stock <= 0 ? '(Out)' : ''}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center border border-neutral-300">
                        <button
                          onClick={() => updateCartItem(item._id, { quantity: item.quantity - 1 })}
                          className="px-2.5 py-1 text-xs font-bold hover:bg-neutral-100"
                        >
                          −
                        </button>
                        <span className="px-3 text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateCartItem(item._id, { quantity: item.quantity + 1 })}
                          className="px-2.5 py-1 text-xs font-bold hover:bg-neutral-100"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-sm sm:text-base font-extrabold text-neutral-950">
                        {formatCurrency(prod.sellingPrice * item.quantity)}
                      </span>
                      {prod.mrp > prod.sellingPrice && (
                        <span className="block text-xs text-neutral-400 line-through">
                          {formatCurrency(prod.mrp * item.quantity)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Price Summary & Coupons */}
        <div className="lg:col-span-4 space-y-5">
          {/* Coupon Box */}
          <div className="border border-neutral-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
              <Tag className="w-4 h-4 text-red-700" />
              Apply Promo Code
            </div>
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter code (e.g. AURA10)"
                className="flex-1 border border-neutral-300 px-3 py-2 text-xs font-bold uppercase focus:border-neutral-950 outline-none"
              />
              <button
                type="submit"
                disabled={applying}
                className="px-4 py-2 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
              >
                {applying ? '...' : summary.couponCode ? 'Update' : 'Apply'}
              </button>
            </form>

            {summary.couponCode && (
              <div className="flex items-center justify-between text-xs bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-800">
                <span className="font-bold">Applied: {summary.couponCode}</span>
                <button
                  onClick={() => {
                    setCouponInput('');
                    applyCoupon('');
                  }}
                  className="text-red-700 font-semibold hover:underline"
                >
                  Remove
                </button>
              </div>
            )}

            {publicCoupons.length > 0 && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Available Offers
                </p>
                {publicCoupons.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => {
                      setCouponInput(c.code);
                      if (isAuthenticated) applyCoupon(c.code);
                    }}
                    className="w-full text-left border border-dashed border-neutral-300 hover:border-neutral-950 p-2 text-xs transition-colors"
                  >
                    <span className="font-extrabold text-neutral-950">{c.code}</span>
                    <span className="block text-[11px] text-neutral-500 mt-0.5">{c.description}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Summary Card */}
          <div className="border border-neutral-200 bg-neutral-50 p-5 space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.18em]">Order Summary</h2>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Total MRP</span>
                <span>{formatCurrency(summary.mrpTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Product Discount</span>
                <span>− {formatCurrency(summary.productDiscount)}</span>
              </div>
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon ({summary.couponCode})</span>
                  <span>− {formatCurrency(summary.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span>
                  {summary.shippingCharge === 0 ? (
                    <span className="text-emerald-700 font-bold">FREE</span>
                  ) : (
                    formatCurrency(summary.shippingCharge)
                  )}
                </span>
              </div>
              {summary.shippingCharge > 0 && (
                <p className="text-[11px] text-neutral-500">
                  Add {formatCurrency(summary.freeShippingThreshold - summary.subtotal)} more for free shipping.
                </p>
              )}

              <div className="border-t border-neutral-200 pt-3 flex justify-between text-base font-extrabold text-neutral-950">
                <span>Total Payable</span>
                <span>{formatCurrency(summary.totalAmount)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-extrabold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% Authentic Menswear • COD Available
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
