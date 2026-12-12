import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { MapPin, Plus, Truck, CreditCard, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SafeImage from '../components/SafeImage';
import { formatCurrency } from '../utils/format';

export default function CheckoutPage() {
  const { items, summary, applyCoupon, fetchCart, clearCartState } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const directItem = location.state?.directItem || null;

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);

  const [newAddress, setNewAddress] = useState({
    fullName: user?.fullName || '',
    mobile: user?.mobile || '',
    pincode: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    landmark: '',
    label: 'Home',
    isDefault: true,
  });

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [couponCode, setCouponCode] = useState(summary.couponCode || '');
  const [directDiscount, setDirectDiscount] = useState(0);
  const [directCouponApplied, setDirectCouponApplied] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    api
      .get('/addresses')
      .then((res) => {
        const list = res.data.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def._id);
        } else {
          setShowNewAddress(true);
        }
      })
      .catch(() => setShowNewAddress(true));
  }, []);

  const checkoutItems = directItem
    ? [
        {
          _id: 'direct',
          product: directItem.product,
          size: directItem.size,
          color: directItem.color,
          quantity: directItem.quantity,
        },
      ]
    : items;

  const checkoutSummary = directItem
    ? (() => {
        const p = directItem.product;
        const mrpTotal = (p.mrp || p.sellingPrice) * directItem.quantity;
        const subtotal = p.sellingPrice * directItem.quantity;
        const productDiscount = Math.max(0, mrpTotal - subtotal);
        const discounted = Math.max(0, subtotal - directDiscount);
        const shippingCharge = discounted >= (summary.freeShippingThreshold || 999) ? 0 : 79;
        return {
          mrpTotal,
          subtotal,
          productDiscount,
          couponCode: directCouponApplied,
          couponDiscount: directDiscount,
          shippingCharge,
          totalAmount: discounted + shippingCharge,
        };
      })()
    : summary;

  const handleSaveNewAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', newAddress);
      const saved = data.address;
      setAddresses((prev) => [saved, ...prev.map((a) => ({ ...a, isDefault: false }))]);
      setSelectedAddressId(saved._id);
      setShowNewAddress(false);
      showToast('Shipping address saved.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save address.', 'error');
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!directItem) {
      await applyCoupon(couponCode.trim());
      return;
    }
    if (!couponCode.trim()) {
      setDirectDiscount(0);
      setDirectCouponApplied('');
      return;
    }
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponCode.trim(),
        subtotal: checkoutSummary.subtotal,
      });
      setDirectDiscount(data.discount);
      setDirectCouponApplied(data.coupon.code);
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid coupon.', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    let shippingAddr = addresses.find((a) => a._id === selectedAddressId);
    if (showNewAddress || !shippingAddr) {
      if (
        !newAddress.fullName ||
        !newAddress.mobile ||
        !newAddress.pincode ||
        !newAddress.addressLine1 ||
        !newAddress.city ||
        !newAddress.state
      ) {
        showToast('Please complete your shipping address before placing the order.', 'error');
        return;
      }
      shippingAddr = newAddress;
    }

    if (paymentMethod === 'ONLINE_GATEWAY') {
      showToast(
        'Online payment gateway requires live merchant API keys. Please select Cash on Delivery (COD) to complete your order.',
        'info'
      );
      return;
    }

    setPlacingOrder(true);
    try {
      const payload = {
        shippingAddress: {
          fullName: shippingAddr.fullName,
          mobile: shippingAddr.mobile,
          pincode: shippingAddr.pincode,
          addressLine1: shippingAddr.addressLine1,
          addressLine2: shippingAddr.addressLine2 || '',
          city: shippingAddr.city,
          state: shippingAddr.state,
          landmark: shippingAddr.landmark || '',
        },
        paymentMethod,
        couponCode: checkoutSummary.couponCode || '',
        customerNote,
      };

      if (directItem) {
        payload.directItem = {
          productId: directItem.productId,
          size: directItem.size,
          color: directItem.color,
          quantity: directItem.quantity,
        };
      }

      const { data } = await api.post('/orders', payload);
      if (!directItem) {
        clearCartState();
        fetchCart();
      }
      showToast('Order placed successfully!');
      navigate(`/account/orders/${data.order._id}`, { state: { justPlaced: true } });
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not place order.', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Your bag is empty</h1>
        <Link
          to="/products"
          className="inline-block px-6 py-3 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
        >
          Shop Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="mb-8 border-b border-neutral-200 pb-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400">
          SECURE CHECKOUT
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">SHIPPING & PAYMENT</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Shipping Address & Payment */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Address */}
          <section className="border border-neutral-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4" /> 1. Delivery Address
              </h2>
              {addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewAddress((s) => !s)}
                  className="text-xs font-bold text-red-700 hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showNewAddress ? 'Use Saved Address' : 'Add New Address'}
                </button>
              )}
            </div>

            {!showNewAddress && addresses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const active = selectedAddressId === addr._id;
                  return (
                    <button
                      type="button"
                      key={addr._id}
                      onClick={() => setSelectedAddressId(addr._id)}
                      className={`text-left p-4 border transition-all ${
                        active ? 'border-neutral-950 bg-neutral-50 ring-1 ring-neutral-950' : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-extrabold uppercase tracking-wider">{addr.label}</span>
                        {active && <CheckCircle2 className="w-4 h-4 text-neutral-950" />}
                      </div>
                      <p className="text-sm font-bold">{addr.fullName}</p>
                      <p className="text-xs text-neutral-600 mt-1">
                        {addr.addressLine1}
                        {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {addr.city}, {addr.state} — {addr.pincode}
                      </p>
                      <p className="text-xs font-semibold text-neutral-800 mt-1.5">Mobile: {addr.mobile}</p>
                    </button>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleSaveNewAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <input
                  required
                  placeholder="Full Name *"
                  value={newAddress.fullName}
                  onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                  className="border border-neutral-300 px-3 py-2.5 text-xs focus:border-neutral-950 outline-none"
                />
                <input
                  required
                  placeholder="10-Digit Mobile Number *"
                  value={newAddress.mobile}
                  onChange={(e) => setNewAddress({ ...newAddress, mobile: e.target.value })}
                  className="border border-neutral-300 px-3 py-2.5 text-xs focus:border-neutral-950 outline-none"
                />
                <input
                  required
                  maxLength={6}
                  placeholder="6-Digit PIN Code *"
                  value={newAddress.pincode}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, pincode: e.target.value.replace(/\D/g, '') })
                  }
                  className="border border-neutral-300 px-3 py-2.5 text-xs focus:border-neutral-950 outline-none"
                />
                <select
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                  className="border border-neutral-300 px-3 py-2.5 text-xs bg-white focus:border-neutral-950 outline-none"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  required
                  placeholder="Flat / House No., Building, Street *"
                  value={newAddress.addressLine1}
                  onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                  className="sm:col-span-2 border border-neutral-300 px-3 py-2.5 text-xs focus:border-neutral-950 outline-none"
                />
                <input
                  placeholder="Area / Landmark (Optional)"
                  value={newAddress.addressLine2}
                  onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                  className="sm:col-span-2 border border-neutral-300 px-3 py-2.5 text-xs focus:border-neutral-950 outline-none"
                />
                <input
                  required
                  placeholder="City *"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  className="border border-neutral-300 px-3 py-2.5 text-xs focus:border-neutral-950 outline-none"
                />
                <input
                  required
                  placeholder="State *"
                  value={newAddress.state}
                  onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                  className="border border-neutral-300 px-3 py-2.5 text-xs focus:border-neutral-950 outline-none"
                />
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
                  >
                    Save & Select Address
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* 2. Payment Method */}
          <section className="border border-neutral-200 p-6 space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4" /> 2. Payment Method
            </h2>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3 p-4 border cursor-pointer transition-all ${
                  paymentMethod === 'COD'
                    ? 'border-neutral-950 bg-neutral-50 ring-1 ring-neutral-950'
                    : 'border-neutral-200'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-neutral-950"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">Cash on Delivery (COD)</span>
                    <Truck className="w-4 h-4 text-emerald-700" />
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Pay in cash or UPI upon doorstep delivery. Zero extra COD convenience fee.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 border cursor-pointer transition-all ${
                  paymentMethod === 'ONLINE_GATEWAY'
                    ? 'border-amber-600 bg-amber-50/40'
                    : 'border-neutral-200'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'ONLINE_GATEWAY'}
                  onChange={() => setPaymentMethod('ONLINE_GATEWAY')}
                  className="mt-1 accent-neutral-950"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">
                      Online Payment Gateway (UPI / Cards / Netbanking)
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-neutral-200 px-2 py-0.5">
                      Gateway Ready
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Razorpay / Stripe webhook architecture ready. Live merchant keys are not configured in this environment.
                  </p>
                  {paymentMethod === 'ONLINE_GATEWAY' && (
                    <div className="mt-2 flex items-start gap-2 text-xs text-amber-800 bg-amber-100/70 p-2.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Online payments are not simulated without a live gateway. Please switch to Cash on Delivery to place your order now.
                      </span>
                    </div>
                  )}
                </div>
              </label>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-semibold text-neutral-600 mb-1.5">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="e.g. Call before arriving, leave with security..."
                className="w-full border border-neutral-300 px-3 py-2 text-xs focus:border-neutral-950 outline-none"
              />
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="border border-neutral-200 bg-neutral-50 p-6 space-y-5 sticky top-24">
            <h2 className="text-sm font-extrabold uppercase tracking-[0.18em]">Order Review</h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {checkoutItems.map((item) => (
                <div key={item._id} className="flex items-center gap-3 text-xs">
                  <SafeImage
                    src={item.product?.images?.[0]}
                    alt={item.product?.name}
                    className="w-12 h-16 object-cover bg-white border border-neutral-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-neutral-900 truncate">{item.product?.name}</p>
                    <p className="text-neutral-500">
                      Size {item.size} • {item.color} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold">
                    {formatCurrency((item.product?.sellingPrice || 0) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleApplyCoupon} className="flex gap-2 pt-2 border-t border-neutral-200">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Promo code (AURA10)"
                className="flex-1 border border-neutral-300 bg-white px-3 py-2 text-xs font-bold uppercase outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
              >
                Apply
              </button>
            </form>

            <div className="space-y-2 text-xs border-t border-neutral-200 pt-4">
              <div className="flex justify-between text-neutral-600">
                <span>MRP Total</span>
                <span>{formatCurrency(checkoutSummary.mrpTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Product Discount</span>
                <span>− {formatCurrency(checkoutSummary.productDiscount)}</span>
              </div>
              {checkoutSummary.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({checkoutSummary.couponCode})</span>
                  <span>− {formatCurrency(checkoutSummary.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Shipping</span>
                <span>
                  {checkoutSummary.shippingCharge === 0
                    ? 'FREE'
                    : formatCurrency(checkoutSummary.shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-neutral-950 border-t border-neutral-200 pt-3">
                <span>Total Payable</span>
                <span>{formatCurrency(checkoutSummary.totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={placingOrder || paymentMethod === 'ONLINE_GATEWAY'}
              className="w-full py-4 bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-400 text-white text-xs font-extrabold uppercase tracking-[0.2em] transition-colors"
            >
              {placingOrder ? 'Placing Order...' : `Place Order (${formatCurrency(checkoutSummary.totalAmount)})`}
            </button>

            <p className="text-[11px] text-neutral-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Server-verified pricing & inventory protection
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
