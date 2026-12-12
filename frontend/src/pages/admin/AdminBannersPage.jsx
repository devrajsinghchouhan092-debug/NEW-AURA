import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, ImagePlus } from 'lucide-react';
import api from '../../services/api';
import SafeImage from '../../components/SafeImage';
import ImagePickerModal from '../../components/admin/ImagePickerModal';
import { useToast } from '../../context/ToastContext';

const EMPTY_BANNER = {
  title: '',
  subtitle: '',
  description: '',
  badge: '',
  image: '',
  ctaText: 'EXPLORE COLLECTION',
  ctaLink: '/products',
  secondaryCtaText: '',
  secondaryCtaLink: '',
  type: 'hero',
  theme: 'dark',
  displayOrder: 1,
  isActive: true,
};

export default function AdminBannersPage() {
  const { showToast } = useToast();
  const [banners, setBanners] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_BANNER);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = () => {
    api.get('/banners?all=true').then((res) => setBanners(res.data.banners || []));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_BANNER);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b._id);
    setForm({
      title: b.title || '',
      subtitle: b.subtitle || '',
      description: b.description || '',
      badge: b.badge || '',
      image: b.image || '',
      ctaText: b.ctaText || 'EXPLORE COLLECTION',
      ctaLink: b.ctaLink || '/products',
      secondaryCtaText: b.secondaryCtaText || '',
      secondaryCtaLink: b.secondaryCtaLink || '',
      type: b.type || 'hero',
      theme: b.theme || 'dark',
      displayOrder: b.displayOrder || 0,
      isActive: b.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.image) {
      showToast('Please select or upload a banner image.', 'error');
      return;
    }
    try {
      if (editingId) {
        await api.put(`/banners/${editingId}`, form);
        showToast('Banner updated.');
      } else {
        await api.post('/banners', form);
        showToast('Banner created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed.', 'error');
    }
  };

  const toggleActive = async (b) => {
    await api.put(`/banners/${b._id}`, { isActive: !b.isActive });
    showToast(`Banner ${b.isActive ? 'deactivated' : 'activated'}.`);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    await api.delete(`/banners/${id}`);
    showToast('Banner deleted.', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Homepage Banners</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Upload hero campaign slides & promotional banners, edit headlines, CTAs, and display order
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider rounded-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {banners.map((b) => (
          <div key={b._id} className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col">
            <div className="relative aspect-[16/9] bg-neutral-900">
              <SafeImage src={b.image} alt={b.title} className="w-full h-full object-cover opacity-85" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-5 flex flex-col justify-end text-white">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 bg-white text-neutral-950 text-[10px] font-extrabold uppercase">
                    {b.type}
                  </span>
                  <span className="px-2 py-0.5 bg-black/60 text-white text-[10px] font-bold">
                    Order #{b.displayOrder}
                  </span>
                </div>
                <h3 className="font-editorial text-2xl font-semibold">{b.title}</h3>
                <p className="text-xs text-neutral-200 line-clamp-1">{b.description}</p>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-neutral-800">CTA:</span> {b.ctaText} →{' '}
                <span className="text-neutral-500">{b.ctaLink}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleActive(b)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                    b.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-200 text-neutral-600'
                  }`}
                >
                  {b.isActive ? 'Active' : 'Inactive'}
                </button>
                <button
                  onClick={() => openEdit(b)}
                  className="p-1.5 border border-neutral-200 rounded hover:border-neutral-950"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(b._id)}
                  className="p-1.5 border border-neutral-200 rounded text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-2xl w-full max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="text-base font-extrabold">{editingId ? 'Edit Banner' : 'Create Banner'}</h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold uppercase mb-1">Banner Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md bg-white"
                  >
                    <option value="hero">Hero Carousel</option>
                    <option value="promo">Promotional Banner</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Badge Text</label>
                  <input
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="NEW SEASON DROP"
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Headline *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="DEFINE YOUR OWN AURA."
                  className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Subtitle</label>
                <input
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                />
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase mb-1">Primary CTA Text</label>
                  <input
                    value={form.ctaText}
                    onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Primary CTA Link</label>
                  <input
                    value={form.ctaLink}
                    onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Secondary CTA Text (Hero)</label>
                  <input
                    value={form.secondaryCtaText}
                    onChange={(e) => setForm({ ...form, secondaryCtaText: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Secondary CTA Link</label>
                  <input
                    value={form.secondaryCtaLink}
                    onChange={(e) => setForm({ ...form, secondaryCtaLink: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase mb-1">Banner Image *</label>
                <div className="flex items-center gap-3">
                  {form.image && (
                    <SafeImage src={form.image} className="w-28 h-16 object-cover rounded border" />
                  )}
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="px-4 py-2 bg-neutral-950 text-white rounded-md font-bold inline-flex items-center gap-1.5"
                  >
                    <ImagePlus className="w-3.5 h-3.5" /> Upload / Select Image
                  </button>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                Banner Active on Homepage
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
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ImagePickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        folder="banners"
        onSelect={(url) => setForm((prev) => ({ ...prev, image: url }))}
      />
    </div>
  );
}
