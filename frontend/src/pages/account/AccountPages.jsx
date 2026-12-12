import React, { useState, useEffect } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import {
  Package,
  MapPin,
  Trash2,
  Plus,
  CheckCircle2,
  ArrowLeft,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import ProductCard from '../../components/ProductCard';
import SafeImage from '../../components/SafeImage';
import { formatCurrency, formatDate, formatDateTime, ORDER_STATUS_COLORS } from '../../utils/format';

export function ProfileSection() {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', { fullName, mobile });
      updateUserState(data.user);
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border border-neutral-200 p-6 sm:p-8 bg-white space-y-6">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight">MY PROFILE</h2>
        <p className="text-xs text-neutral-500 mt-0.5">Manage your personal details.</p>
      </div>

      <form onSubmit={handleSave} className="max-w-lg space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">Email Address</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">Mobile Number</label>
          <input
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-neutral-950 outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-widest"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

export function OrdersSection() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="border border-neutral-200 p-8 text-xs text-neutral-500">Loading your orders...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="border border-neutral-200 p-6 bg-white">
        <h2 className="text-lg font-extrabold tracking-tight">MY ORDERS</h2>
        <p className="text-xs text-neutral-500 mt-0.5">Track shipments, view invoices, or manage active orders.</p>
      </div>

      {orders.length === 0 ? (
        <div className="border border-neutral-200 p-12 text-center space-y-3 bg-white">
          <Package className="w-8 h-8 text-neutral-300 mx-auto" />
          <p className="text-sm font-bold">You haven’t placed any orders yet.</p>
          <Link
            to="/products"
            className="inline-block px-6 py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="border border-neutral-200 p-5 bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
              <div>
                <p className="text-xs font-extrabold tracking-wider">{order.orderNumber}</p>
                <p className="text-[11px] text-neutral-500">Placed on {formatDate(order.createdAt)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 border ${
                    ORDER_STATUS_COLORS[order.orderStatus] || 'bg-neutral-100 text-neutral-800'
                  }`}
                >
                  {order.orderStatus}
                </span>
                <Link
                  to={`/account/orders/${order._id}`}
                  className="text-xs font-bold uppercase tracking-wider underline underline-offset-4 hover:text-red-700"
                >
                  View Details
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {order.items.slice(0, 3).map((item, idx) => (
                    <SafeImage
                      key={idx}
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-14 object-cover border border-white shadow-sm bg-neutral-100"
                    />
                  ))}
                </div>
                <div className="text-xs">
                  <p className="font-bold text-neutral-900">
                    {order.items[0]?.name}
                    {order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}
                  </p>
                  <p className="text-neutral-500">Payment: {order.paymentMethod}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-neutral-400 uppercase">Total</p>
                <p className="text-base font-extrabold">{formatCurrency(order.totalAmount)}</p>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function OrderDetailSection() {
  const { id } = useParams();
  const location = useLocation();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api
      .get(`/orders/my/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/my/${id}/cancel`, {
        reason: 'Cancelled by customer from account dashboard',
      });
      setOrder(data.order);
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel order.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <div className="border border-neutral-200 p-8 text-xs text-neutral-500">Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="border border-neutral-200 p-8 text-center space-y-3 bg-white">
        <p className="text-sm font-bold">Order not found.</p>
        <Link to="/account/orders" className="text-xs font-bold underline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {location.state?.justPlaced && (
        <div className="bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-extrabold text-emerald-900">Thank you! Your order is confirmed.</p>
            <p className="text-xs text-emerald-700 mt-0.5">
              Order {order.orderNumber} has been received and will be dispatched shortly.
            </p>
          </div>
        </div>
      )}

      <div className="border border-neutral-200 p-6 bg-white space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <Link
              to="/account/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-neutral-950 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
            </Link>
            <h2 className="text-xl font-extrabold tracking-tight">{order.orderNumber}</h2>
            <p className="text-xs text-neutral-500">Placed on {formatDateTime(order.createdAt)}</p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-bold uppercase tracking-wider px-3 py-1 border ${
                ORDER_STATUS_COLORS[order.orderStatus]
              }`}
            >
              {order.orderStatus}
            </span>
            {['Pending', 'Confirmed'].includes(order.orderStatus) && (
              <button
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="inline-flex items-center gap-1 px-3 py-1.5 border border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold uppercase tracking-wider"
              >
                <XCircle className="w-3.5 h-3.5" />
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>

        {/* Items */}
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider">Items Ordered</h3>
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 border border-neutral-100 p-3">
              <SafeImage
                src={item.image}
                alt={item.name}
                className="w-16 h-20 object-cover bg-neutral-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link
                  to={item.slug ? `/products/${item.slug}` : '#'}
                  className="text-sm font-bold hover:underline"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Size: {item.size} • Colour: {item.color} • Qty: {item.quantity}
                </p>
              </div>
              <span className="text-sm font-extrabold">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        {/* Address & Totals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-neutral-200 pt-5">
          <div className="space-y-1.5 text-xs">
            <h4 className="font-extrabold uppercase tracking-wider mb-2">Shipping Address</h4>
            <p className="font-bold text-sm">{order.shippingAddress.fullName}</p>
            <p className="text-neutral-600">{order.shippingAddress.addressLine1}</p>
            {order.shippingAddress.addressLine2 && (
              <p className="text-neutral-600">{order.shippingAddress.addressLine2}</p>
            )}
            <p className="text-neutral-600">
              {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}
            </p>
            <p className="font-semibold pt-1">Mobile: {order.shippingAddress.mobile}</p>
          </div>

          <div className="space-y-2 text-xs bg-neutral-50 p-4 border border-neutral-200">
            <h4 className="font-extrabold uppercase tracking-wider mb-2">Payment Breakdown</h4>
            <div className="flex justify-between text-neutral-600">
              <span>Payment Method</span>
              <span className="font-bold text-neutral-900">
                {order.paymentMethod} ({order.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Items Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Coupon ({order.couponCode})</span>
                <span>− {formatCurrency(order.couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span>{order.shippingCharge === 0 ? 'FREE' : formatCurrency(order.shippingCharge)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold border-t border-neutral-200 pt-2">
              <span>Total Paid / Payable</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        {order.statusHistory?.length > 0 && (
          <div className="border-t border-neutral-200 pt-5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider mb-3">Order Timeline</h4>
            <div className="space-y-2.5">
              {order.statusHistory.map((step, i) => (
                <div key={i} className="flex items-start gap-3 text-xs">
                  <span className="w-2 h-2 rounded-full bg-neutral-950 mt-1.5 shrink-0" />
                  <div>
                    <span className="font-bold">{step.status}</span>
                    <span className="text-neutral-400 mx-2">•</span>
                    <span className="text-neutral-500">{formatDateTime(step.updatedAt)}</span>
                    {step.note && <p className="text-neutral-600 mt-0.5">{step.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function WishlistSection() {
  const { wishlistProducts } = useCart();

  return (
    <div className="space-y-5">
      <div className="border border-neutral-200 p-6 bg-white">
        <h2 className="text-lg font-extrabold tracking-tight">MY WISHLIST</h2>
        <p className="text-xs text-neutral-500 mt-0.5">Saved styles ready whenever you are.</p>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="border border-neutral-200 p-12 text-center space-y-3 bg-white">
          <p className="text-sm font-bold">Your wishlist is empty.</p>
          <Link
            to="/products"
            className="inline-block px-6 py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
          >
            Discover Styles
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {wishlistProducts.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AddressesSection() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    mobile: user?.mobile || '',
    pincode: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    label: 'Home',
    isDefault: true,
  });

  const loadAddresses = () => {
    api.get('/addresses').then((res) => setAddresses(res.data.addresses || []));
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/addresses', form);
      showToast('Address added.');
      setShowForm(false);
      loadAddresses();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add address.', 'error');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/addresses/${id}`);
    showToast('Address removed.', 'info');
    loadAddresses();
  };

  const handleSetDefault = async (id) => {
    await api.put(`/addresses/${id}`, { isDefault: true });
    showToast('Default address updated.');
    loadAddresses();
  };

  return (
    <div className="space-y-5">
      <div className="border border-neutral-200 p-6 bg-white flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight">SAVED ADDRESSES</h2>
          <p className="text-xs text-neutral-500 mt-0.5">Manage your delivery destinations.</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="px-4 py-2 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" /> {showForm ? 'Cancel' : 'Add Address'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="border border-neutral-200 p-6 bg-white grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <input
            required
            placeholder="Full Name *"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="border border-neutral-300 px-3 py-2.5 text-xs outline-none focus:border-neutral-950"
          />
          <input
            required
            placeholder="Mobile Number *"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            className="border border-neutral-300 px-3 py-2.5 text-xs outline-none focus:border-neutral-950"
          />
          <input
            required
            maxLength={6}
            placeholder="6-Digit PIN Code *"
            value={form.pincode}
            onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
            className="border border-neutral-300 px-3 py-2.5 text-xs outline-none focus:border-neutral-950"
          />
          <select
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="border border-neutral-300 px-3 py-2.5 text-xs bg-white outline-none"
          >
            <option value="Home">Home</option>
            <option value="Work">Work</option>
            <option value="Other">Other</option>
          </select>
          <input
            required
            placeholder="Address Line 1 *"
            value={form.addressLine1}
            onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
            className="sm:col-span-2 border border-neutral-300 px-3 py-2.5 text-xs outline-none focus:border-neutral-950"
          />
          <input
            placeholder="Address Line 2 (Optional)"
            value={form.addressLine2}
            onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
            className="sm:col-span-2 border border-neutral-300 px-3 py-2.5 text-xs outline-none focus:border-neutral-950"
          />
          <input
            required
            placeholder="City *"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="border border-neutral-300 px-3 py-2.5 text-xs outline-none focus:border-neutral-950"
          />
          <input
            required
            placeholder="State *"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="border border-neutral-300 px-3 py-2.5 text-xs outline-none focus:border-neutral-950"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div key={addr._id} className="border border-neutral-200 p-5 bg-white flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {addr.label}
                </span>
                {addr.isDefault && (
                  <span className="text-[10px] font-bold uppercase bg-neutral-950 text-white px-2 py-0.5">
                    Default
                  </span>
                )}
              </div>
              <p className="text-sm font-bold">{addr.fullName}</p>
              <p className="text-xs text-neutral-600 mt-1">{addr.addressLine1}</p>
              {addr.addressLine2 && <p className="text-xs text-neutral-600">{addr.addressLine2}</p>}
              <p className="text-xs text-neutral-600">
                {addr.city}, {addr.state} — {addr.pincode}
              </p>
              <p className="text-xs font-semibold mt-1.5">Mobile: {addr.mobile}</p>
            </div>
            <div className="flex items-center justify-between border-t border-neutral-100 mt-4 pt-3 text-xs">
              {!addr.isDefault ? (
                <button
                  onClick={() => handleSetDefault(addr._id)}
                  className="font-bold underline hover:text-red-700"
                >
                  Set as Default
                </button>
              ) : (
                <span className="text-neutral-400">Primary delivery address</span>
              )}
              <button
                onClick={() => handleDelete(addr._id)}
                className="text-neutral-400 hover:text-red-600"
                aria-label="Delete address"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChangePasswordSection() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put('/auth/change-password', form);
      showToast(data.message);
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update password.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border border-neutral-200 p-6 sm:p-8 bg-white space-y-6">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight">CHANGE PASSWORD</h2>
        <p className="text-xs text-neutral-500 mt-0.5">Keep your account secure with a strong password.</p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Current Password
          </label>
          <input
            type="password"
            required
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-950"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            New Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-950"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-950"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-widest"
        >
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
