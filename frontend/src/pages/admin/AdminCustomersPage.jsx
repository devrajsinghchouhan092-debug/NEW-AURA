import React, { useState, useEffect, useCallback } from 'react';
import { Search, Eye, X, UserCheck, UserX } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS } from '../../utils/format';

export default function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDetail, setSelectedDetail] = useState(null);

  const load = useCallback(async () => {
    const { data } = await api.get(`/admin/customers?search=${encodeURIComponent(search)}`);
    setCustomers(data.customers || []);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleStatus = async (id) => {
    try {
      const { data } = await api.put(`/admin/customers/${id}/toggle-status`);
      showToast(data.message);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const openCustomerOrders = async (id) => {
    const { data } = await api.get(`/admin/customers/${id}`);
    setSelectedDetail(data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Customers</h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          View registered shoppers, lifetime spend, order history, and account status
        </p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
        <Search className="w-4 h-4 text-neutral-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name, email, or mobile..."
          className="flex-1 text-xs outline-none"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Lifetime Spend</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="py-3.5 px-4">
                    <p className="font-bold">{c.fullName}</p>
                    <p className="text-[11px] text-neutral-500">{c.email}</p>
                  </td>
                  <td className="py-3.5 px-4">{c.mobile}</td>
                  <td className="py-3.5 px-4 text-neutral-500">{formatDate(c.createdAt)}</td>
                  <td className="py-3.5 px-4 font-bold">{c.orderCount}</td>
                  <td className="py-3.5 px-4 font-extrabold">{formatCurrency(c.totalSpent)}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => openCustomerOrders(c._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-neutral-200 rounded hover:border-neutral-950 font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" /> History
                    </button>
                    <button
                      onClick={() => handleToggleStatus(c._id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 border rounded font-bold ${
                        c.isActive
                          ? 'border-red-200 text-red-700 hover:bg-red-50'
                          : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      {c.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-xl w-full max-h-[85vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold">{selectedDetail.customer.fullName}</h3>
                <p className="text-xs text-neutral-500">
                  {selectedDetail.customer.email} • {selectedDetail.customer.mobile}
                </p>
              </div>
              <button onClick={() => setSelectedDetail(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-3 text-xs">
              <p className="font-bold uppercase text-[10px] text-neutral-400">
                Order History ({selectedDetail.orders.length})
              </p>
              {selectedDetail.orders.length === 0 ? (
                <p className="text-neutral-500">No orders placed yet.</p>
              ) : (
                selectedDetail.orders.map((ord) => (
                  <div key={ord._id} className="border border-neutral-200 p-3.5 rounded-lg flex items-center justify-between">
                    <div>
                      <p className="font-bold">{ord.orderNumber}</p>
                      <p className="text-neutral-500">{formatDate(ord.createdAt)} • {ord.items.length} item(s)</p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className={`inline-block px-2 py-0.5 text-[10px] font-bold border ${ORDER_STATUS_COLORS[ord.orderStatus]}`}>
                        {ord.orderStatus}
                      </span>
                      <p className="font-extrabold">{formatCurrency(ord.totalAmount)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
