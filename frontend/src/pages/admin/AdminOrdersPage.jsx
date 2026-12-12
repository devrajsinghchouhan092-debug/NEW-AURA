import React, { useState, useEffect, useCallback } from 'react';
import { Search, Eye, X } from 'lucide-react';
import api from '../../services/api';
import SafeImage from '../../components/SafeImage';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDateTime, ORDER_STATUS_COLORS } from '../../utils/format';

const STATUSES = ['All', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadOrders = useCallback(async () => {
    const { data } = await api.get(
      `/orders/admin/all?status=${statusFilter}&search=${encodeURIComponent(search)}`
    );
    setOrders(data.orders || []);
  }, [statusFilter, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdating(true);
    try {
      const { data } = await api.put(`/orders/admin/${orderId}/status`, { orderStatus: newStatus });
      showToast(`Order ${data.order.orderNumber} updated to ${newStatus}.`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(data.order);
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Order Management</h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          View customer orders, inspect line items, and progress fulfillment statuses
        </p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                statusFilter === st
                  ? 'bg-neutral-950 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border border-neutral-300 rounded-lg px-3 py-2 w-full sm:w-64">
          <Search className="w-4 h-4 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order #, name, mobile, city..."
            className="text-xs outline-none flex-1"
          />
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((ord) => (
                <tr key={ord._id} className="hover:bg-neutral-50/60">
                  <td className="py-3.5 px-4 font-bold">
                    {ord.orderNumber}
                    <span className="block text-[10px] text-neutral-400 font-normal">
                      {formatDateTime(ord.createdAt)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold">{ord.shippingAddress?.fullName}</p>
                    <p className="text-[11px] text-neutral-500">
                      {ord.shippingAddress?.city} • {ord.shippingAddress?.mobile}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">{ord.items.length} item(s)</td>
                  <td className="py-3.5 px-4 font-extrabold">{formatCurrency(ord.totalAmount)}</td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold">{ord.paymentMethod}</span>
                    <span className="block text-[10px] text-neutral-500">{ord.paymentStatus}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      disabled={updating}
                      value={ord.orderStatus}
                      onChange={(e) => handleStatusUpdate(ord._id, e.target.value)}
                      className={`px-2.5 py-1 text-[11px] font-bold border rounded ${
                        ORDER_STATUS_COLORS[ord.orderStatus]
                      }`}
                    >
                      {STATUSES.filter((s) => s !== 'All').map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-neutral-200 rounded-md hover:border-neutral-950 font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-2xl w-full max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold">{selectedOrder.orderNumber}</h3>
                <p className="text-xs text-neutral-500">{formatDateTime(selectedOrder.createdAt)}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-neutral-50 p-4 rounded-lg border border-neutral-200">
                <div>
                  <p className="font-bold uppercase text-[10px] text-neutral-400 mb-1">Shipping To</p>
                  <p className="font-bold text-sm">{selectedOrder.shippingAddress.fullName}</p>
                  <p>{selectedOrder.shippingAddress.addressLine1}</p>
                  <p>
                    {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} —{' '}
                    {selectedOrder.shippingAddress.pincode}
                  </p>
                  <p className="font-semibold mt-1">Phone: {selectedOrder.shippingAddress.mobile}</p>
                </div>
                <div>
                  <p className="font-bold uppercase text-[10px] text-neutral-400 mb-1">Summary</p>
                  <p>Subtotal: {formatCurrency(selectedOrder.subtotal)}</p>
                  {selectedOrder.couponDiscount > 0 && (
                    <p className="text-emerald-700">
                      Coupon ({selectedOrder.couponCode}): − {formatCurrency(selectedOrder.couponDiscount)}
                    </p>
                  )}
                  <p>Shipping: {formatCurrency(selectedOrder.shippingCharge)}</p>
                  <p className="text-sm font-extrabold mt-1">
                    Total: {formatCurrency(selectedOrder.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="font-bold uppercase text-[10px] text-neutral-400">Order Items</p>
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 border border-neutral-100 p-2.5 rounded">
                    <SafeImage src={item.image} className="w-12 h-14 object-cover rounded" />
                    <div className="flex-1">
                      <p className="font-bold">{item.name}</p>
                      <p className="text-neutral-500">
                        SKU: {item.sku} • Size: {item.size} • {item.color} • Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-extrabold">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
