import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, ImagePlus } from 'lucide-react';
import api from '../../services/api';
import SafeImage from '../../components/SafeImage';
import ImagePickerModal from '../../components/admin/ImagePickerModal';
import { useToast } from '../../context/ToastContext';
import { useStore } from '../../context/StoreContext';

const EMPTY_CAT = {
  name: '',
  slug: '',
  description: '',
  image: '',
  navGroup: 'Featured',
  displayOrder: 0,
  showInHomepage: true,
  isActive: true,
};

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const { refreshStoreData } = useStore();
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CAT);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = () => {
    api.get('/categories?all=true').then((res) => setCategories(res.data.categories || []));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CAT);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image: cat.image || '',
      navGroup: cat.navGroup || 'Featured',
      displayOrder: cat.displayOrder || 0,
      showInHomepage: cat.showInHomepage !== false,
      isActive: cat.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        showToast('Category updated.');
      } else {
        await api.post('/categories', form);
        showToast('Category created.');
      }
      setModalOpen(false);
      load();
      refreshStoreData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed.', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      showToast('Category deleted.', 'info');
      load();
      refreshStoreData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Categories</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Organize storefront navigation and Shop by Category cards
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider rounded-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> New Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat) => (
          <div key={cat._id} className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-neutral-100 relative">
              <SafeImage src={cat.image} alt={cat.name} className="w-full h-full object-cover object-top" />
              <span
                className={`absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold uppercase rounded ${
                  cat.isActive ? 'bg-emerald-600 text-white' : 'bg-neutral-700 text-white'
                }`}
              >
                {cat.isActive ? 'Active' : 'Hidden'}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                  <span>{cat.navGroup}</span>
                  <span>Order #{cat.displayOrder}</span>
                </div>
                <h3 className="text-sm font-extrabold mt-0.5">{cat.name}</h3>
                <p className="text-xs text-neutral-500 line-clamp-2 mt-1">{cat.description}</p>
              </div>
              <div className="flex items-center justify-between border-t border-neutral-100 pt-3 text-xs">
                <span className="font-semibold text-neutral-600">{cat.productCount || 0} products</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => openEdit(cat)}
                    className="p-1.5 border border-neutral-200 rounded hover:border-neutral-950"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat._id, cat.name)}
                    className="p-1.5 border border-neutral-200 rounded text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-lg w-full rounded-xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="text-base font-extrabold">{editingId ? 'Edit Category' : 'Create Category'}</h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold uppercase mb-1">Category Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase mb-1">Nav Group</label>
                  <select
                    value={form.navGroup}
                    onChange={(e) => setForm({ ...form, navGroup: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md bg-white"
                  >
                    {['T-Shirts', 'Shirts', 'Bottomwear', 'Hoodies', 'Footwear', 'Accessories', 'Featured'].map(
                      (g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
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
              <div>
                <label className="block font-bold uppercase mb-1">Category Image</label>
                <div className="flex items-center gap-3">
                  {form.image && (
                    <SafeImage src={form.image} className="w-14 h-16 object-cover rounded border" />
                  )}
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="px-4 py-2 bg-neutral-950 text-white rounded-md font-bold inline-flex items-center gap-1.5"
                  >
                    <ImagePlus className="w-3.5 h-3.5" /> Select / Upload Image
                  </button>
                </div>
              </div>
              <div className="flex gap-5 pt-1">
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.showInHomepage}
                    onChange={(e) => setForm({ ...form, showInHomepage: e.target.checked })}
                  />
                  Show on Homepage
                </label>
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Active
                </label>
              </div>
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ImagePickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        folder="categories"
        onSelect={(url) => setForm((prev) => ({ ...prev, image: url }))}
      />
    </div>
  );
}
