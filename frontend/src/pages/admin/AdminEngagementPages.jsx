import React, { useState, useEffect } from 'react';
import { Star, Trash2, Check, EyeOff, Download, ImagePlus, Save } from 'lucide-react';
import api from '../../services/api';
import SafeImage from '../../components/SafeImage';
import ImagePickerModal from '../../components/admin/ImagePickerModal';
import { useToast } from '../../context/ToastContext';
import { useStore } from '../../context/StoreContext';
import { formatDate } from '../../utils/format';

export function AdminReviewsPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);

  const load = () => {
    api.get('/reviews/admin/all').then((res) => setReviews(res.data.reviews || []));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleApprove = async (rev) => {
    await api.put(`/reviews/admin/${rev._id}`, { isApproved: !rev.isApproved });
    showToast(rev.isApproved ? 'Review hidden.' : 'Review approved.');
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    await api.delete(`/reviews/admin/${id}`);
    showToast('Review deleted.', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Customer Reviews</h1>
        <p className="text-xs text-neutral-500 mt-0.5">Moderate product feedback and ratings</p>
      </div>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <div
            key={rev._id}
            className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 bg-neutral-950 text-white px-2 py-0.5 font-bold rounded">
                  {rev.rating} <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                </span>
                <span className="font-bold text-sm">{rev.title || 'Review'}</span>
                <span className="text-neutral-400">on</span>
                <span className="font-semibold text-neutral-800">{rev.product?.name}</span>
              </div>
              <p className="text-neutral-600">{rev.comment}</p>
              <p className="text-[11px] text-neutral-400">
                By {rev.userName} • {formatDate(rev.createdAt)}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => toggleApprove(rev)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold border ${
                  rev.isApproved
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-neutral-300 bg-neutral-100 text-neutral-600'
                }`}
              >
                {rev.isApproved ? <Check className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {rev.isApproved ? 'Approved' : 'Hidden'}
              </button>
              <button
                onClick={() => handleDelete(rev._id)}
                className="p-2 border border-neutral-200 rounded-lg text-red-600 hover:bg-red-50"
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

export function AdminSubscribersPage() {
  const { showToast } = useToast();
  const [subscribers, setSubscribers] = useState([]);

  const load = () => {
    api.get('/newsletter/admin/all').then((res) => setSubscribers(res.data.subscribers || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleExportCsv = () => {
    const csv = ['Email,Subscribed Date', ...subscribers.map((s) => `${s.email},${s.createdAt}`)].join(
      '\n'
    );
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'new-aura-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id) => {
    await api.delete(`/newsletter/admin/${id}`);
    showToast('Subscriber removed.', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Newsletter Subscribers</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            {subscribers.length} active email subscriber(s)
          </p>
        </div>
        <button
          onClick={handleExportCsv}
          className="px-4 py-2 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider rounded-lg inline-flex items-center gap-1.5"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <table className="w-full text-xs text-left">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Subscribed On</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {subscribers.map((sub) => (
              <tr key={sub._id}>
                <td className="py-3 px-4 font-bold">{sub.email}</td>
                <td className="py-3 px-4 text-neutral-500">{formatDate(sub.createdAt)}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => handleDelete(sub._id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const { refreshStoreData } = useStore();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    api.get('/settings').then((res) => setForm(res.data.settings));
  }, []);

  if (!form) {
    return <div className="p-8 text-xs text-neutral-500">Loading settings...</div>;
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', form);
      showToast('Website settings saved and live on storefront!');
      refreshStoreData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Website Settings</h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Update brand logo, top announcement bar, shipping thresholds, contact details & social links
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-neutral-200 rounded-xl p-6 space-y-6 text-xs">
        {/* Branding & Announcement */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-neutral-100 pb-2">
            Brand & Announcement Bar
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold uppercase mb-1">Brand Name</label>
              <input
                value={form.brandName || ''}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full border border-neutral-300 px-3 py-2 rounded-md"
              />
            </div>
            <div>
              <label className="block font-bold uppercase mb-1">Brand Logo (Optional Override)</label>
              <div className="flex items-center gap-3">
                {form.logoImage && (
                  <SafeImage src={form.logoImage} className="h-9 w-auto border rounded p-1" />
                )}
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="px-3 py-2 bg-neutral-950 text-white rounded-md font-bold inline-flex items-center gap-1.5"
                >
                  <ImagePlus className="w-3.5 h-3.5" /> Upload Logo
                </button>
                {form.logoImage && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logoImage: '' })}
                    className="text-red-600 font-bold"
                  >
                    Use Text Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold uppercase mb-1">Top Announcement Message</label>
            <input
              value={form.announcementText || ''}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="w-full border border-neutral-300 px-3 py-2 rounded-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block font-bold uppercase mb-1">Announcement Link</label>
              <input
                value={form.announcementLink || ''}
                onChange={(e) => setForm({ ...form, announcementLink: e.target.value })}
                className="w-full border border-neutral-300 px-3 py-2 rounded-md"
              />
            </div>
            <label className="inline-flex items-center gap-2 font-bold pt-4">
              <input
                type="checkbox"
                checked={form.announcementActive !== false}
                onChange={(e) => setForm({ ...form, announcementActive: e.target.checked })}
              />
              Show Announcement Bar
            </label>
          </div>
        </div>

        {/* Shipping & Contact */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-neutral-100 pb-2">
            Shipping & Contact Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold uppercase mb-1">Free Shipping Threshold (₹)</label>
              <input
                type="number"
                value={form.freeShippingThreshold ?? 999}
                onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })}
                className="w-full border border-neutral-300 px-3 py-2 rounded-md"
              />
            </div>
            <div>
              <label className="block font-bold uppercase mb-1">Standard Shipping Fee (₹)</label>
              <input
                type="number"
                value={form.defaultShippingCharge ?? 79}
                onChange={(e) => setForm({ ...form, defaultShippingCharge: Number(e.target.value) })}
                className="w-full border border-neutral-300 px-3 py-2 rounded-md"
              />
            </div>
            <div>
              <label className="block font-bold uppercase mb-1">Contact Email</label>
              <input
                value={form.contactEmail || ''}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="w-full border border-neutral-300 px-3 py-2 rounded-md"
              />
            </div>
            <div>
              <label className="block font-bold uppercase mb-1">Contact Phone</label>
              <input
                value={form.contactPhone || ''}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="w-full border border-neutral-300 px-3 py-2 rounded-md"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold uppercase mb-1">Studio Address</label>
              <input
                value={form.contactAddress || ''}
                onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
                className="w-full border border-neutral-300 px-3 py-2 rounded-md"
              />
            </div>
          </div>
        </div>

        {/* Footer & Socials */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider border-b border-neutral-100 pb-2">
            Footer Content & Social Links
          </h2>
          <div>
            <label className="block font-bold uppercase mb-1">Footer Brand Story</label>
            <textarea
              rows={2}
              value={form.footerAbout || ''}
              onChange={(e) => setForm({ ...form, footerAbout: e.target.value })}
              className="w-full border border-neutral-300 px-3 py-2 rounded-md"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {['instagram', 'twitter', 'facebook', 'youtube'].map((net) => (
              <div key={net}>
                <label className="block font-bold uppercase mb-1">{net} URL</label>
                <input
                  value={form.socialLinks?.[net] || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socialLinks: { ...(form.socialLinks || {}), [net]: e.target.value },
                    })
                  }
                  className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-neutral-950 hover:bg-neutral-800 text-white font-bold uppercase tracking-wider rounded-lg inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      <ImagePickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        folder="brand"
        onSelect={(url) => setForm((prev) => ({ ...prev, logoImage: url }))}
      />
    </div>
  );
}
