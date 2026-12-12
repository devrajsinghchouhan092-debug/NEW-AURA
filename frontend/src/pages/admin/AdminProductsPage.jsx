import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, X, ImagePlus } from 'lucide-react';
import api from '../../services/api';
import SafeImage from '../../components/SafeImage';
import ImagePickerModal from '../../components/admin/ImagePickerModal';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/format';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  shortDescription: '',
  description: '',
  category: '',
  sellingPrice: '',
  mrp: '',
  images: [],
  sizes: [
    { size: 'S', stock: 10 },
    { size: 'M', stock: 15 },
    { size: 'L', stock: 15 },
    { size: 'XL', stock: 10 },
  ],
  colors: [{ name: 'Obsidian Black', hex: '#141414' }],
  specifications: {
    fabric: '100% Combed Ring-Spun Cotton',
    fit: 'Oversized Boxy Fit',
    sleeve: 'Half Sleeve',
    neck: 'Crew Neck',
    care: 'Cold machine wash',
    origin: 'Crafted in India',
  },
  tags: '',
  isNewArrival: true,
  isBestSeller: false,
  isTrending: false,
  isPublished: true,
};

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        api.get(`/products?includeUnpublished=true&limit=100&search=${encodeURIComponent(search)}`),
        api.get('/categories?all=true'),
      ]);
      setProducts(pRes.data.products || []);
      setCategories(cRes.data.categories || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_PRODUCT,
      category: categories[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      name: prod.name,
      sku: prod.sku,
      shortDescription: prod.shortDescription || '',
      description: prod.description || '',
      category: prod.category?._id || prod.category || '',
      sellingPrice: prod.sellingPrice,
      mrp: prod.mrp,
      images: prod.images || [],
      sizes: prod.sizes?.length ? prod.sizes : [{ size: 'M', stock: 10 }],
      colors: prod.colors?.length ? prod.colors : [{ name: 'Black', hex: '#111111' }],
      specifications: { ...EMPTY_PRODUCT.specifications, ...(prod.specifications || {}) },
      tags: (prod.tags || []).join(', '),
      isNewArrival: Boolean(prod.isNewArrival),
      isBestSeller: Boolean(prod.isBestSeller),
      isTrending: Boolean(prod.isTrending),
      isPublished: prod.isPublished !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.images.length) {
      showToast('Please add at least one product image.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        sellingPrice: Number(form.sellingPrice),
        mrp: Number(form.mrp),
        sizes: form.sizes
          .filter((s) => s.size.trim())
          .map((s) => ({ size: s.size.trim(), stock: Number(s.stock) || 0 })),
        colors: form.colors.filter((c) => c.name.trim()),
        tags: String(form.tags)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        showToast('Product updated.');
      } else {
        await api.post('/products', payload);
        showToast('Product created.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted.', 'info');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const togglePublish = async (prod) => {
    try {
      await api.put(`/products/${prod._id}`, { isPublished: !prod.isPublished });
      showToast(prod.isPublished ? 'Product unpublished.' : 'Product published.');
      loadData();
    } catch {
      showToast('Failed to update status.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Products Catalog</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Create, edit, publish, and manage multi-image menswear products
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
        <Search className="w-4 h-4 text-neutral-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name, SKU, or tag..."
          className="flex-1 text-xs outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price / MRP</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Flags</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-neutral-500">
                    Loading products...
                  </td>
                </tr>
              ) : (
                products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-neutral-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={prod.images?.[0]}
                          alt={prod.name}
                          className="w-11 h-14 object-cover rounded bg-neutral-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-neutral-950 truncate max-w-[230px]">{prod.name}</p>
                          <p className="text-[11px] text-neutral-400">SKU: {prod.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{prod.category?.name || '—'}</td>
                    <td className="py-3 px-4">
                      <span className="font-extrabold">{formatCurrency(prod.sellingPrice)}</span>
                      <span className="block text-[11px] text-neutral-400 line-through">
                        {formatCurrency(prod.mrp)}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold">
                      <span className={prod.totalStock === 0 ? 'text-red-600' : 'text-neutral-900'}>
                        {prod.totalStock} units
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {prod.isNewArrival && (
                          <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded">
                            NEW
                          </span>
                        )}
                        {prod.isBestSeller && (
                          <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded">
                            BEST
                          </span>
                        )}
                        {prod.isTrending && (
                          <span className="px-1.5 py-0.5 bg-purple-50 text-purple-700 text-[10px] font-bold rounded">
                            TREND
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => togglePublish(prod)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          prod.isPublished
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {prod.isPublished ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEdit(prod)}
                        className="p-1.5 border border-neutral-200 rounded hover:border-neutral-950"
                        title="Edit product"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod._id, prod.name)}
                        className="p-1.5 border border-neutral-200 rounded text-red-600 hover:bg-red-50"
                        title="Delete product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-3xl w-full max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-bold uppercase mb-1">Product Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">SKU *</label>
                  <input
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                    placeholder="NA-TS-001"
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md uppercase"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Category *</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">MRP (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold uppercase mb-1">Short Description</label>
                  <input
                    value={form.shortDescription}
                    onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold uppercase mb-1">Full Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full border border-neutral-300 px-3 py-2 rounded-md"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="border-t border-neutral-200 pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold uppercase">Product Images *</label>
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-950 text-white rounded-md font-bold"
                  >
                    <ImagePlus className="w-3.5 h-3.5" /> Add / Upload Images
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {form.images.map((img, i) => (
                    <div key={i} className="relative w-20 aspect-[3/4] border border-neutral-200 rounded overflow-hidden">
                      <SafeImage src={img} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) })
                        }
                        className="absolute top-1 right-1 bg-black/75 text-white rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sizes & Stock */}
              <div className="border-t border-neutral-200 pt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold uppercase">Sizes & Stock</label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, sizes: [...form.sizes, { size: '', stock: 10 }] })
                    }
                    className="text-red-700 font-bold hover:underline"
                  >
                    + Add Size Row
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {form.sizes.map((s, idx) => (
                    <div key={idx} className="flex items-center gap-1 border border-neutral-200 p-1.5 rounded">
                      <input
                        placeholder="Size"
                        value={s.size}
                        onChange={(e) => {
                          const next = [...form.sizes];
                          next[idx] = { ...next[idx], size: e.target.value };
                          setForm({ ...form, sizes: next });
                        }}
                        className="w-14 border border-neutral-300 px-1.5 py-1 rounded text-center font-bold"
                      />
                      <input
                        type="number"
                        min="0"
                        value={s.stock}
                        onChange={(e) => {
                          const next = [...form.sizes];
                          next[idx] = { ...next[idx], stock: e.target.value };
                          setForm({ ...form, sizes: next });
                        }}
                        className="w-full border border-neutral-300 px-1.5 py-1 rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, sizes: form.sizes.filter((_, i) => i !== idx) })
                        }
                        className="text-neutral-400 hover:text-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="border-t border-neutral-200 pt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold uppercase">Colours</label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        colors: [...form.colors, { name: 'Stone Grey', hex: '#9CA3AF' }],
                      })
                    }
                    className="text-red-700 font-bold hover:underline"
                  >
                    + Add Colour
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {form.colors.map((c, idx) => (
                    <div key={idx} className="flex items-center gap-2 border border-neutral-200 p-1.5 rounded">
                      <input
                        type="color"
                        value={c.hex}
                        onChange={(e) => {
                          const next = [...form.colors];
                          next[idx] = { ...next[idx], hex: e.target.value };
                          setForm({ ...form, colors: next });
                        }}
                        className="w-8 h-7 border-0 cursor-pointer"
                      />
                      <input
                        placeholder="Colour name"
                        value={c.name}
                        onChange={(e) => {
                          const next = [...form.colors];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setForm({ ...form, colors: next });
                        }}
                        className="flex-1 border border-neutral-300 px-2 py-1 rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, colors: form.colors.filter((_, i) => i !== idx) })
                        }
                        className="text-neutral-400 hover:text-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visibility Toggles */}
              <div className="border-t border-neutral-200 pt-4 flex flex-wrap gap-5">
                {[
                  ['isNewArrival', 'New Arrival'],
                  ['isBestSeller', 'Best Seller'],
                  ['isTrending', 'Trending Now'],
                  ['isPublished', 'Published on Storefront'],
                ].map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key])}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                      className="accent-neutral-950"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 border border-neutral-300 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-neutral-950 text-white rounded-lg font-bold uppercase tracking-wider"
                >
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ImagePickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        multiple
        folder="products"
        onSelect={(urls) => {
          const list = Array.isArray(urls) ? urls : [urls];
          setForm((prev) => ({ ...prev, images: [...prev.images, ...list] }));
        }}
      />
    </div>
  );
}
