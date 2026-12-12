import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Highest Discount' },
];

const DISCOUNT_OPTIONS = [
  { value: '10', label: '10% & above' },
  { value: '20', label: '20% & above' },
  { value: '30', label: '30% & above' },
  { value: '40', label: '40% & above' },
];

export default function ProductsPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useStore();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [facets, setFacets] = useState({ sizes: [], colors: [], priceRange: { min: 0, max: 5000 } });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategorySlug = slug || searchParams.get('category') || '';
  const activeNavGroup = searchParams.get('navGroup') || '';
  const activeSearch = searchParams.get('search') || '';
  const activeSort = searchParams.get('sort') || 'popularity';
  const activeSize = searchParams.get('size') || '';
  const activeColor = searchParams.get('color') || '';
  const activeMinPrice = searchParams.get('minPrice') || '';
  const activeMaxPrice = searchParams.get('maxPrice') || '';
  const activeMinDiscount = searchParams.get('minDiscount') || '';
  const activeNew = searchParams.get('isNewArrival') || '';
  const activeTrending = searchParams.get('isTrending') || '';
  const activeBestSeller = searchParams.get('isBestSeller') || '';
  const activePage = Number(searchParams.get('page')) || 1;

  const [localSearch, setLocalSearch] = useState(activeSearch);
  const [priceMinInput, setPriceMinInput] = useState(activeMinPrice);
  const [priceMaxInput, setPriceMaxInput] = useState(activeMaxPrice);

  useEffect(() => {
    setLocalSearch(activeSearch);
    setPriceMinInput(activeMinPrice);
    setPriceMaxInput(activeMaxPrice);
  }, [activeSearch, activeMinPrice, activeMaxPrice]);

  useEffect(() => {
    api
      .get('/products/filters')
      .then((res) => setFacets(res.data))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeCategorySlug) params.set('category', activeCategorySlug);
      if (activeNavGroup) params.set('navGroup', activeNavGroup);
      if (activeSearch) params.set('search', activeSearch);
      if (activeSort) params.set('sort', activeSort);
      if (activeSize) params.set('size', activeSize);
      if (activeColor) params.set('color', activeColor);
      if (activeMinPrice) params.set('minPrice', activeMinPrice);
      if (activeMaxPrice) params.set('maxPrice', activeMaxPrice);
      if (activeMinDiscount) params.set('minDiscount', activeMinDiscount);
      if (activeNew) params.set('isNewArrival', activeNew);
      if (activeTrending) params.set('isTrending', activeTrending);
      if (activeBestSeller) params.set('isBestSeller', activeBestSeller);
      params.set('page', String(activePage));
      params.set('limit', '12');

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [
    activeCategorySlug,
    activeNavGroup,
    activeSearch,
    activeSort,
    activeSize,
    activeColor,
    activeMinPrice,
    activeMaxPrice,
    activeMinDiscount,
    activeNew,
    activeTrending,
    activeBestSeller,
    activePage,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const toggleMultiFilter = (key, value) => {
    const current = (searchParams.get(key) || '').split(',').filter(Boolean);
    const exists = current.includes(value);
    const updated = exists ? current.filter((v) => v !== value) : [...current, value];
    updateFilter(key, updated.join(','));
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const applyPriceRange = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (priceMinInput) next.set('minPrice', priceMinInput);
    else next.delete('minPrice');
    if (priceMaxInput) next.set('maxPrice', priceMaxInput);
    else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  };

  const activeCategoryObj = categories.find((c) => c.slug === activeCategorySlug);
  const pageTitle = activeCategoryObj
    ? activeCategoryObj.name
    : activeNavGroup
    ? activeNavGroup
    : activeNew === 'true'
    ? 'New Arrivals'
    : activeTrending === 'true'
    ? 'Trending Now'
    : activeBestSeller === 'true'
    ? 'Best Sellers'
    : activeSearch
    ? `Results for "${activeSearch}"`
    : 'All Men’s Fashion';

  const selectedSizes = activeSize.split(',').filter(Boolean);
  const selectedColors = activeColor.split(',').filter(Boolean);

  const FilterPanel = (
    <div className="space-y-7">
      {/* Categories */}
      <div>
        <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] mb-3">Categories</h3>
        <div className="space-y-1.5">
          <Link
            to="/products"
            className={`block text-xs py-1 transition-colors ${
              !activeCategorySlug && !activeNavGroup
                ? 'font-bold text-neutral-950 underline underline-offset-4'
                : 'text-neutral-600 hover:text-neutral-950'
            }`}
          >
            All Menswear
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className={`flex items-center justify-between text-xs py-1 transition-colors ${
                activeCategorySlug === cat.slug
                  ? 'font-bold text-red-700'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-neutral-400">({cat.productCount || 0})</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="border-t border-neutral-200 pt-5">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] mb-3">Price Range (₹)</h3>
        <form onSubmit={applyPriceRange} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={priceMinInput}
              onChange={(e) => setPriceMinInput(e.target.value)}
              className="w-full border border-neutral-300 px-2.5 py-1.5 text-xs focus:border-neutral-950 outline-none"
            />
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={priceMaxInput}
              onChange={(e) => setPriceMaxInput(e.target.value)}
              className="w-full border border-neutral-300 px-2.5 py-1.5 text-xs focus:border-neutral-950 outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 bg-neutral-950 text-white text-[11px] font-bold uppercase tracking-wider hover:bg-neutral-800"
          >
            Apply Price
          </button>
        </form>
      </div>

      {/* Size Filter */}
      <div className="border-t border-neutral-200 pt-5">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] mb-3">Size</h3>
        <div className="flex flex-wrap gap-1.5">
          {(facets.sizes.length ? facets.sizes : ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34']).map((sz) => {
            const active = selectedSizes.includes(sz);
            return (
              <button
                key={sz}
                onClick={() => toggleMultiFilter('size', sz)}
                className={`px-2.5 py-1 text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-neutral-950 text-white border-neutral-950'
                    : 'border-neutral-300 text-neutral-700 hover:border-neutral-950'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Filter */}
      <div className="border-t border-neutral-200 pt-5">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] mb-3">Colour</h3>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {facets.colors.map((c) => {
            const active = selectedColors.includes(c.name);
            return (
              <button
                key={c.name}
                onClick={() => toggleMultiFilter('color', c.name)}
                className={`w-full flex items-center gap-2.5 text-xs py-1 px-1.5 text-left transition-colors ${
                  active ? 'bg-neutral-100 font-bold text-neutral-950' : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-neutral-300 shrink-0"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="truncate">{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Discount Filter */}
      <div className="border-t border-neutral-200 pt-5">
        <h3 className="text-xs font-extrabold uppercase tracking-[0.18em] mb-3">Discount</h3>
        <div className="space-y-1.5">
          {DISCOUNT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() =>
                updateFilter('minDiscount', activeMinDiscount === opt.value ? '' : opt.value)
              }
              className={`block w-full text-left text-xs py-1 transition-colors ${
                activeMinDiscount === opt.value
                  ? 'font-bold text-red-700'
                  : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb & Header */}
      <div className="mb-8 border-b border-neutral-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-neutral-500 mb-2 flex items-center gap-1.5">
            <Link to="/" className="hover:text-neutral-950">
              Home
            </Link>
            <span>/</span>
            <span className="text-neutral-900 font-medium">{pageTitle}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">{pageTitle}</h1>
          {activeCategoryObj?.description && (
            <p className="text-sm text-neutral-500 mt-1.5 max-w-2xl">{activeCategoryObj.description}</p>
          )}
        </div>

        {/* Search + Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateFilter('search', localSearch.trim());
            }}
            className="relative"
          >
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search in collection..."
              className="pl-9 pr-3 py-2 border border-neutral-300 text-xs focus:border-neutral-950 outline-none w-48 sm:w-56"
            />
          </form>

          <select
            value={activeSort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="border border-neutral-300 px-3 py-2 text-xs font-semibold bg-white focus:border-neutral-950 outline-none"
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 border border-neutral-950 px-3.5 py-2 text-xs font-bold uppercase tracking-wider"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>
        </div>
      </div>

      {/* Main Grid with Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-neutral-100">
          {FilterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-5 text-xs text-neutral-500">
            <span>
              Showing <strong className="text-neutral-950">{products.length}</strong> of{' '}
              <strong className="text-neutral-950">{pagination.total}</strong> styles
            </span>
            {(activeSearch ||
              activeSize ||
              activeColor ||
              activeMinPrice ||
              activeMaxPrice ||
              activeMinDiscount ||
              activeNavGroup) && (
              <button
                onClick={clearAllFilters}
                className="text-red-700 font-bold hover:underline uppercase tracking-wider"
              >
                Clear Filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-[3/4] bg-neutral-100 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="border border-neutral-200 py-16 px-6 text-center space-y-3">
              <p className="text-base font-bold text-neutral-900">No matching products found</p>
              <p className="text-xs text-neutral-500 max-w-md mx-auto">
                Try clearing some filters or searching for another style such as oversized tees, hoodies, or denim.
              </p>
              <button
                onClick={clearAllFilters}
                className="mt-2 px-6 py-2.5 bg-neutral-950 text-white text-xs font-bold uppercase tracking-wider"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-9 sm:gap-x-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                disabled={activePage <= 1}
                onClick={() => updateFilter('page', String(activePage - 1))}
                className="p-2 border border-neutral-300 disabled:opacity-40 hover:border-neutral-950"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: pagination.pages }).map((_, idx) => {
                const p = idx + 1;
                return (
                  <button
                    key={p}
                    onClick={() => updateFilter('page', String(p))}
                    className={`w-9 h-9 text-xs font-bold border ${
                      p === activePage
                        ? 'bg-neutral-950 text-white border-neutral-950'
                        : 'border-neutral-300 hover:border-neutral-950'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                disabled={activePage >= pagination.pages}
                onClick={() => updateFilter('page', String(activePage + 1))}
                className="p-2 border border-neutral-300 disabled:opacity-40 hover:border-neutral-950"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full z-10 flex flex-col">
            <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-widest">Filter Styles</span>
              <button onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">{FilterPanel}</div>
          </div>
        </div>
      )}
    </div>
  );
}
