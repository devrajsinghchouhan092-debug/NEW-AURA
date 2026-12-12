import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Pencil, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatCurrency } from '../../utils/format';

const EMPTY_COUPON = {
  code: '',
  description: '',
  discountType: 'percentage',
  discountValue: 10,
  maxDiscount: 500,
  minOrderValue: 999,
  expiresAt: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
  usageLimit: 0,
  isActive: true,
};

export default function AdminCouponsPage() {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COUPON);

  const load = () => {
    api.get('/coupons').then((res) => setCoupons(res.data.coupons || []));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_COUPON);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      code: c.code,
      description: c.description || '',
      discountType: c.discountType,
      discountValue: c.discountValue,
      maxDiscount: c.maxDiscount || 0,
      minOrderValue: c.minOrderValue || 0,
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : '',
      usageLimit: c.usageLimit || 0,
      isActive: c.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        code: form.code.toUpperCase().trim(),
        discountValue: Number(form.discountValue),
        maxDiscount: Number(form.maxDiscount) || 0,
        minOrderValue: Number(form.minOrderValue) || 0,
        usageLimit: Number(form.usageLimit) || 0,
      };
      if (editingId) {
        await api.put(`/coupons/${editingId}`, payload);
        showToast('Coupon updated.');
      } else {
        await api.post('/coupons', payload);
        showToast('Coupon created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed.', 'error');
    }
  };

  const handleToggle = async (c) => {
    await api.put(`/coupons/${c._id}`, { isActive: !c.isActive });
    showToast(`Coupon ${c.isActive ? 'deactivated' : 'activated'}.`);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await api.delete(`/coupons/${id}`);
    showToast('Coupon deleted.', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Coupons & Promo Codes</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Configure percentage or fixed discounts with minimum order thresholds
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider rounded-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Min Order</th>
                <th className="py-3 px-4">Expires</th>
                <th className="py-3 px-4">Used</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {coupons.map((c) => (
                <tr key={c._id}>
                  <td className="py-3.5 px-4">
                    <span className="font-extrabold tracking-wider bg-neutral-100 px-2 py-1 rounded">
                      {c.code}
                    </span>
                    <p className="text-[11px] text-neutral-500 mt-1">{c.description}</p>
                  </td>
                  <td className="py-3.5 px-4 font-bold">
                    {c.discountType === 'percentage'
                      ? `${c.discountValue}%${c.maxDiscount ? ` (max ${formatCurrency(c.maxDiscount)})` : ''}`
                      : formatCurrency(c.discountValue)}
                  </td>
                  <td className="py-3.5 px-4">{formatCurrency(c.minOrderValue)}</td>
                  <td className="py-3.5 px-4 text-neutral-500">{formatDate(c.expiresAt)}</td>
                  <td className="py-3.5 px-4">
                    {c.usedCount} / {c.usageLimit > 0 ? c.usageLimit : '∞'}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => handleToggle(c)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => openEdit(c)}
                      className="p-1.5 border border-neutral-200 rounded hover:border-neutral-950"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="p-1.5 border border-neutral-200 rounded text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-lg w-full rounded-xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="text-base font-extrabold">{editingId ? 'Edit Coupon' : 'Create Coupon'}</h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase mb-1">Code *</label>
                  <input
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="AURA20"
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md uppercase font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Type *</label>
                  <select
                    value={form.discountType}
                    onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md bg-white"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Discount Value *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.discountValue}
                    onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Max Discount (₹, 0 = none)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.maxDiscount}
                    onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Min Order Value (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.minOrderValue}
                    onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Expiration Date *</label>
                  <input
                    type="date"
                    required
                    value={form.expiresAt}
                    onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold uppercase mb-1">Description</label>
                <input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                />
              </div>
              <label className="inline-flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Coupon Active
              </label>
              <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-neutral-300 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-neutral-950 text-white rounded-lg font-bold uppercase"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
