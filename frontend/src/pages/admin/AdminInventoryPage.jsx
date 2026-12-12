import React, { useState, useEffect, useCallback } from 'react';
import { Search, Save } from 'lucide-react';
import api from '../../services/api';
import SafeImage from '../../components/SafeImage';
import { useToast } from '../../context/ToastContext';

export default function AdminInventoryPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [draftStock, setDraftStock] = useState({});
  const [savingId, setSavingId] = useState(null);

  const load = useCallback(async () => {
    const { data } = await api.get(
      `/admin/inventory?filterType=${filterType}&search=${encodeURIComponent(search)}`
    );
    const list = data.products || [];
    setProducts(list);
    const initial = {};
    list.forEach((p) => {
      initial[p._id] = p.sizes || [];
    });
    setDraftStock(initial);
  }, [filterType, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSizeStockChange = (productId, sizeName, newVal) => {
    setDraftStock((prev) => ({
      ...prev,
      [productId]: (prev[productId] || []).map((s) =>
        s.size === sizeName ? { ...s, stock: Math.max(0, Number(newVal) || 0) } : s
      ),
    }));
  };

  const handleSaveStock = async (productId) => {
    setSavingId(productId);
    try {
      await api.put(`/admin/inventory/${productId}`, { sizes: draftStock[productId] });
      showToast('Size-wise stock updated.');
      load();
    } catch {
      showToast('Failed to update stock.', 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Inventory Management</h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Monitor size-wise stock levels, low-stock alerts, and out-of-stock SKUs
        </p>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {[
            ['all', 'All SKUs'],
            ['low', 'Low Stock (≤ 15)'],
            ['out', 'Out of Stock'],
          ].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilterType(val)}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors ${
                filterType === val
                  ? 'bg-neutral-950 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border border-neutral-300 rounded-lg px-3 py-2 w-full sm:w-64">
          <Search className="w-4 h-4 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU or name..."
            className="text-xs outline-none flex-1"
          />
        </div>
      </div>

      <div className="space-y-3">
        {products.map((prod) => {
          const sizes = draftStock[prod._id] || [];
          const total = sizes.reduce((s, x) => s + (Number(x.stock) || 0), 0);
          return (
            <div
              key={prod._id}
              className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-[240px]">
                <SafeImage
                  src={prod.images?.[0]}
                  className="w-12 h-14 object-cover rounded bg-neutral-100 shrink-0"
                />
                <div>
                  <p className="text-sm font-bold text-neutral-950">{prod.name}</p>
                  <p className="text-xs text-neutral-500">
                    SKU: {prod.sku} • Total:{' '}
                    <strong className={total === 0 ? 'text-red-600' : total <= 15 ? 'text-amber-700' : 'text-emerald-700'}>
                      {total} units
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {sizes.map((s) => (
                  <div key={s.size} className="flex flex-col items-center bg-neutral-50 border border-neutral-200 rounded-lg p-2">
                    <span className="text-[10px] font-bold text-neutral-500 mb-1">{s.size}</span>
                    <input
                      type="number"
                      min="0"
                      value={s.stock}
                      onChange={(e) => handleSizeStockChange(prod._id, s.size, e.target.value)}
                      className={`w-14 text-center text-xs font-bold border rounded py-1 ${
                        s.stock === 0 ? 'border-red-300 bg-red-50 text-red-700' : 'border-neutral-300 bg-white'
                      }`}
                    />
                  </div>
                ))}

                <button
                  onClick={() => handleSaveStock(prod._id)}
                  disabled={savingId === prod._id}
                  className="px-4 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingId === prod._id ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
