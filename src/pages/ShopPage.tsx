import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, X } from 'lucide-react';
import type { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

const COLOURS = ['Hazel', 'Brown', 'Grey', 'Blue', 'Green', 'Honey', 'Clear'];
const LENS_TYPES = [
  'Natural Colour',
  'Premium Colour',
  'Transparent Power',
  'Toric Astigmatism',
  'Multifocal',
  'Lens Care Solution',
];
const DURATIONS = ['Daily', 'Monthly', 'Quarterly', '6-Month', 'Multi-Purpose'];
const POWERS = ['0.00 (Plano)', '-1.00', '-2.00', '-3.00', '-4.00', '-5.00', '-6.00'];
const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹1,200', min: '', max: '1200' },
  { label: '₹1,200 – ₹1,500', min: '1200', max: '1500' },
  { label: 'Above ₹1,500', min: '1500', max: '' },
];

export function ShopPage() {
  const { categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const colour = searchParams.get('colour') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const lensType = searchParams.get('lensType') || '';
  const duration = searchParams.get('duration') || '';
  const power = searchParams.get('power') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const bestSeller = searchParams.get('bestSeller') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';

  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    document.title = 'Shop Contact Lenses Online | SWAKEE India';
    const controller = new AbortController();
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/products?${searchParams.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Unable to load products right now.');
        const data = (await res.json()) as Product[];
        setProducts(data);
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load catalogue.');
        }
      } finally {
        setLoading(false);
      }
    };
    void fetchProducts();
    return () => controller.abort();
  }, [searchParams]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const setPriceRange = (min: string, max: string) => {
    const next = new URLSearchParams(searchParams);
    if (min) next.set('minPrice', min);
    else next.delete('minPrice');
    if (max) next.set('maxPrice', max);
    else next.delete('maxPrice');
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  const activeFilterCount = useMemo(() => {
    let c = 0;
    for (const k of [
      'colour',
      'category',
      'brand',
      'lensType',
      'duration',
      'power',
      'minPrice',
      'maxPrice',
      'bestSeller',
      'search',
    ]) {
      if (searchParams.get(k)) c += 1;
    }
    return c;
  }, [searchParams]);

  const availableBrands = useMemo(() => {
    const set = new Set<string>(['Alcon', 'Bausch + Lomb', 'Celebration', 'CooperVision', 'Johnson & Johnson', 'Polylite', 'SWAKEE']);
    products.forEach((p) => set.add(p.brand));
    return Array.from(set);
  }, [products]);

  const pageHeading = useMemo(() => {
    if (colour) return `${colour} Contact Lenses`;
    if (bestSeller === 'true') return 'Best Sellers';
    if (category === 'coloured-lenses') return 'Coloured Contact Lenses';
    if (category === 'power-lenses') return 'Power Contact Lenses';
    if (category === 'toric-astigmatism-lenses') return 'For Astigmatism (Toric)';
    if (category === 'lens-care-solutions') return 'Lens Care & Solutions';
    const matchedCat = categories.find((c) => c.slug === category);
    if (matchedCat) return matchedCat.name;
    return 'All Contact Lenses';
  }, [colour, bestSeller, category, categories]);

  const filterPanelContent = (
    <div className="space-y-7">
      {/* Search inside catalogue */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]">
          Search
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam('search', localSearch.trim());
          }}
          className="relative mt-2.5"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C555E]" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Shade, name, material..."
            className="w-full rounded-xl border border-[#1D1B1E]/15 bg-white py-2 pl-9 pr-3 text-sm text-[#1D1B1E] focus:border-[#8C6D7B] focus:outline-none"
          />
        </form>
      </div>

      {/* Colour filter */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]">Colour</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {COLOURS.map((c) => {
            const active = colour.toLowerCase() === c.toLowerCase();
            return (
              <button
                key={c}
                type="button"
                onClick={() => updateParam('colour', active ? '' : c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#1D1B1E] text-[#FAF8F5]'
                    : 'bg-[#F2ECE4] text-[#1D1B1E] hover:bg-[#EFEAF4]'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category filter */}
      <div>
        <label
          htmlFor="filter-category"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => updateParam('category', e.target.value)}
          className="mt-2 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] focus:border-[#8C6D7B] focus:outline-none"
        >
          <option value="">All Categories</option>
          <option value="coloured-lenses">All Coloured Lenses</option>
          <option value="power-lenses">Power Supported Lenses</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Lens Type */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]">
          Lens Type
        </p>
        <div className="mt-2 space-y-1.5">
          {LENS_TYPES.map((lt) => {
            const active = lensType.toLowerCase() === lt.toLowerCase();
            return (
              <button
                key={lt}
                type="button"
                onClick={() => updateParam('lensType', active ? '' : lt)}
                className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#EFEAF4] text-[#1D1B1E] font-semibold'
                    : 'text-[#5C555E] hover:bg-[#F2ECE4]/70 hover:text-[#1D1B1E]'
                }`}
              >
                {lt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lens Duration */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]">
          Replacement Schedule
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {DURATIONS.map((d) => {
            const active = duration.toLowerCase() === d.toLowerCase();
            return (
              <button
                key={d}
                type="button"
                onClick={() => updateParam('duration', active ? '' : d)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#1D1B1E] text-[#FAF8F5]'
                    : 'bg-[#F2ECE4] text-[#1D1B1E] hover:bg-[#EFEAF4]'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]">
          Price (INR)
        </p>
        <div className="mt-2 space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const active = minPrice === range.min && maxPrice === range.max;
            return (
              <button
                key={range.label}
                type="button"
                onClick={() => setPriceRange(range.min, range.max)}
                className={`block w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#EFEAF4] text-[#1D1B1E] font-semibold'
                    : 'text-[#5C555E] hover:bg-[#F2ECE4]/70 hover:text-[#1D1B1E]'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Power Filter */}
      <div>
        <label
          htmlFor="filter-power"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]"
        >
          Power Available
        </label>
        <select
          id="filter-power"
          value={power}
          onChange={(e) => updateParam('power', e.target.value)}
          className="mt-2 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] focus:border-[#8C6D7B] focus:outline-none"
        >
          <option value="">Any Power</option>
          {POWERS.map((pw) => (
            <option key={pw} value={pw}>
              {pw}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div>
        <label
          htmlFor="filter-brand"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]"
        >
          Brand
        </label>
        <select
          id="filter-brand"
          value={brand}
          onChange={(e) => updateParam('brand', e.target.value)}
          className="mt-2 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3 py-2 text-sm text-[#1D1B1E] focus:border-[#8C6D7B] focus:outline-none"
        >
          <option value="">All Brands</option>
          {availableBrands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#1D1B1E]/20 py-2.5 text-xs font-semibold text-[#1D1B1E] transition-colors hover:bg-[#EFEAF4]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#1D1B1E]/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
            SWAKEE Catalogue
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
            {pageHeading}
          </h1>
          <p className="mt-2 text-sm text-[#5C555E]">
            Showing <span className="font-semibold text-[#1D1B1E] tabular-nums">{products.length}</span>{' '}
            {products.length === 1 ? 'product' : 'products'} across daily, monthly, colour, toric, and lens care essentials.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[#1D1B1E]/20 bg-white px-4 py-2 text-xs font-semibold text-[#1D1B1E] lg:hidden"
          >
            <Filter className="h-3.5 w-3.5" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </button>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="rounded-full border border-[#1D1B1E]/15 bg-white px-4 py-2 text-xs font-medium text-[#1D1B1E] focus:border-[#8C6D7B] focus:outline-none"
          >
            <option value="">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      {/* Quick Category Filter Strip */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { label: 'All Lenses', value: '' },
            { label: 'Coloured Lenses', value: 'coloured-lenses' },
            { label: 'Daily Wear', value: 'daily-wear-lenses' },
            { label: 'Monthly Wear', value: 'monthly-wear-lenses' },
            { label: 'For Astigmatism (Toric)', value: 'toric-astigmatism-lenses' },
            { label: 'Transparent Power', value: 'transparent-power-lenses' },
            { label: 'Lens Care & Solutions', value: 'lens-care-solutions' },
          ] as const
        ).map((tab) => {
          const active = category === tab.value && !colour && !lensType;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.delete('colour');
                next.delete('lensType');
                if (tab.value) next.set('category', tab.value);
                else next.delete('category');
                setSearchParams(next);
              }}
              className={`rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#1D1B1E] text-[#FAF8F5]'
                  : 'border border-[#1D1B1E]/15 bg-white text-[#5C555E] hover:border-[#8C6D7B] hover:text-[#1D1B1E]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main layout */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{filterPanelContent}</aside>

        <div className="lg:col-span-9">
          {error ? (
            <div className="rounded-2xl border border-[#8C6D7B]/30 bg-white p-10 text-center">
              <p className="text-sm text-[#1D1B1E]">{error}</p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-2xl border border-[#1D1B1E]/8 bg-white/70"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white px-6 py-16 text-center">
              <p className="font-editorial text-2xl text-[#1D1B1E]">No lenses match these filters</p>
              <p className="mt-2 text-sm text-[#5C555E]">
                Try clearing a colour, duration, or power filter to explore the full SWAKEE range.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-6 rounded-full bg-[#1D1B1E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#1D1B1E]/45 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-[#FAF8F5] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#1D1B1E]/10 px-5 py-4">
              <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">Filter Lenses</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EFEAF4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterPanelContent}</div>
            <div className="border-t border-[#1D1B1E]/10 p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-full bg-[#1D1B1E] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
              >
                View {products.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
