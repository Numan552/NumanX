import { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useSearchParams, useOutletContext } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  Star,
  RotateCcw,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import type { Category, PaginatedProductsResponse } from '../types';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ProductCard } from '../components/common/ProductCard';
import { Pagination } from '../components/common/Pagination';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { displayBrand, formatBDT } from '../utils/format';

const PRICE_PRESETS = [
  { label: 'Under ৳20,000', min: '', max: '20000' },
  { label: '৳20,000 – ৳50,000', min: '20000', max: '50000' },
  { label: '৳50,000 – ৳1,20,000', min: '50000', max: '120000' },
  { label: 'Above ৳1,20,000', min: '120000', max: '' },
];

export function ProductListingPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useOutletContext<{ categories: Category[] }>();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [data, setData] = useState<PaginatedProductsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const q = searchParams.get('q') ?? '';
  const selectedBrands = (searchParams.get('brand') ?? '').split(',').filter(Boolean);
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const selectedAvailability = (searchParams.get('availability') ?? '').split(',').filter(Boolean);
  const minRating = searchParams.get('minRating') ?? '';
  const section = searchParams.get('section') ?? '';
  const sort = searchParams.get('sort') ?? 'popular';
  const page = Number(searchParams.get('page') ?? '1') || 1;

  const [localMinPrice, setLocalMinPrice] = useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);

  useEffect(() => {
    setLocalMinPrice(minPrice);
    setLocalMaxPrice(maxPrice);
  }, [minPrice, maxPrice]);

  const activeCategory = slug ? categories.find((c) => c.slug === slug) : undefined;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (slug) params.set('category', slug);
    if (q) params.set('q', q);
    if (selectedBrands.length > 0) params.set('brand', selectedBrands.join(','));
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (selectedAvailability.length > 0) params.set('availability', selectedAvailability.join(','));
    if (minRating) params.set('minRating', minRating);
    if (section) params.set('section', section);
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    try {
      const res = await apiRequest<PaginatedProductsResponse>(`/products?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [
    slug,
    q,
    selectedBrands.join(','),
    minPrice,
    maxPrice,
    selectedAvailability.join(','),
    minRating,
    section,
    sort,
    page,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateParams = (updates: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    if (resetPage) next.set('page', '1');
    setSearchParams(next);
  };

  const toggleBrand = (brand: string) => {
    const next = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    updateParams({ brand: next.length ? next.join(',') : null });
  };

  const toggleAvailability = (status: string) => {
    const next = selectedAvailability.includes(status)
      ? selectedAvailability.filter((s) => s !== status)
      : [...selectedAvailability, status];
    updateParams({ availability: next.length ? next.join(',') : null });
  };

  const resetAllFilters = () => {
    setSearchParams({});
  };

  const pageTitle = activeCategory
    ? activeCategory.name
    : section === 'offers'
      ? 'Special Offers & Cash Discounts'
      : section === 'featured'
        ? 'Featured Products'
        : q
          ? `Search Results for "${q}"`
          : 'All Tech Products';

  const SidebarContent = (
    <div className="space-y-4">
      {/* Categories */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-4">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">
          Categories
        </h3>
        <ul className="space-y-1 max-h-72 overflow-y-auto nx-scroll pr-1">
          <li>
            <Link
              to="/products"
              onClick={() => setMobileFiltersOpen(false)}
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                !slug ? 'bg-[#EEF4FF] text-[#0062FF]' : 'text-zinc-600 hover:bg-[#F7F8FA]'
              }`}
            >
              <span>All Departments</span>
            </Link>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <Link
                to={`/category/${cat.slug}`}
                onClick={() => setMobileFiltersOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  slug === cat.slug
                    ? 'bg-[#EEF4FF] text-[#0062FF]'
                    : 'text-zinc-600 hover:bg-[#F7F8FA] hover:text-[#111827]'
                }`}
              >
                <span>{cat.name}</span>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-500">
                  {cat.productCount}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Range Filter */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 space-y-3">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
          Price Range (BDT ৳)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={localMinPrice}
            onChange={(e) => setLocalMinPrice(e.target.value)}
            placeholder="Min ৳"
            className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-2.5 py-2 text-xs focus:border-[#0062FF] focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={localMaxPrice}
            onChange={(e) => setLocalMaxPrice(e.target.value)}
            placeholder="Max ৳"
            className="w-full rounded-xl border border-zinc-200 bg-[#F7F8FA] px-2.5 py-2 text-xs focus:border-[#0062FF] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() =>
            updateParams({
              minPrice: localMinPrice || null,
              maxPrice: localMaxPrice || null,
            })
          }
          className="w-full rounded-full bg-[#111827] py-2 text-xs font-bold text-white hover:bg-[#0062FF] transition-colors cursor-pointer"
        >
          Apply Price Filter
        </button>
        <div className="space-y-1 pt-1">
          {PRICE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => updateParams({ minPrice: preset.min || null, maxPrice: preset.max || null })}
              className="block w-full text-left rounded-lg px-2.5 py-1.5 text-xs text-zinc-600 hover:bg-[#F7F8FA] hover:text-[#0062FF] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brand Filters */}
      {data && data.facets.brands.length > 0 && (
        <div className="rounded-2xl border border-zinc-200/90 bg-white p-4">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">
            Brands
          </h3>
          <div className="space-y-1.5 max-h-56 overflow-y-auto nx-scroll pr-1">
            {data.facets.brands.map((b) => (
              <label
                key={b.name}
                className="flex items-center justify-between gap-2 text-xs text-zinc-700 cursor-pointer hover:text-[#0062FF] py-1"
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(b.name)}
                    onChange={() => toggleBrand(b.name)}
                    className="rounded border-zinc-300 text-[#0062FF] focus:ring-[#0062FF]"
                  />
                  <span className="font-medium">{displayBrand(b.name)}</span>
                </span>
                <span className="text-[11px] text-zinc-400">({b.count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Availability Filter */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-4">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">
          Availability
        </h3>
        <div className="space-y-1.5">
          {[
            ['in_stock', 'In Stock'],
            ['low_stock', 'Low Stock'],
            ['pre_order', 'Pre-Order'],
            ['out_of_stock', 'Out of Stock'],
          ].map(([value, label]) => (
            <label
              key={value}
              className="flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer hover:text-[#0062FF] py-1"
            >
              <input
                type="checkbox"
                checked={selectedAvailability.includes(value)}
                onChange={() => toggleAvailability(value)}
                className="rounded border-zinc-300 text-[#0062FF] focus:ring-[#0062FF]"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rating Filter */}
      <div className="rounded-2xl border border-zinc-200/90 bg-white p-4">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-3">
          Customer Rating
        </h3>
        <div className="space-y-1.5">
          {[4, 3].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() =>
                updateParams({ minRating: minRating === String(rating) ? null : String(rating) })
              }
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                minRating === String(rating)
                  ? 'bg-[#EEF4FF] text-[#0062FF] border border-[#C7DCFF]'
                  : 'text-zinc-600 hover:bg-[#F7F8FA]'
              }`}
            >
              <span className="inline-flex items-center gap-0.5">
                {Array.from({ length: rating }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </span>
              <span>{rating}★ &amp; Up</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs
        items={[
          { label: 'Products', to: '/products' },
          ...(activeCategory ? [{ label: activeCategory.name }] : []),
        ]}
      />

      {/* Page Header */}
      <div className="mt-4 rounded-2xl border border-zinc-200/90 bg-white p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">{pageTitle}</h1>
            <p className="mt-1 text-xs sm:text-sm text-zinc-500 max-w-2xl">
              {activeCategory?.description ??
                'Filter official NumanX hardware by brand, BDT price range, availability, and verified buyer ratings.'}
            </p>
          </div>
          {data && (
            <div className="text-xs font-semibold text-zinc-500 shrink-0 md:text-right">
              Showing <span className="text-[#111827] font-bold">{data.products.length}</span> of{' '}
              <span className="text-[#111827] font-bold">{data.pagination.total}</span> products
              {data.facets.minPrice > 0 && (
                <span className="block text-[11px] text-zinc-400 font-mono mt-0.5">
                  {formatBDT(data.facets.minPrice)} – {formatBDT(data.facets.maxPrice)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3">{SidebarContent}</aside>

        <div className="lg:col-span-9 space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-3.5 py-1.5 text-xs font-bold text-[#111827] cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
              </button>

              {(selectedBrands.length > 0 ||
                minPrice ||
                maxPrice ||
                selectedAvailability.length > 0 ||
                minRating ||
                q ||
                section) && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-200 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear Filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <label className="flex items-center gap-2 text-xs font-semibold text-zinc-600">
                <span className="hidden sm:inline">Sort:</span>
                <select
                  value={sort}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                  className="rounded-full border border-zinc-200 bg-[#F7F8FA] px-3.5 py-1.5 text-xs font-semibold text-[#111827] focus:border-[#0062FF] focus:outline-none"
                >
                  <option value="popular">Popularity (Best Selling)</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </label>

              <div className="inline-flex rounded-full border border-zinc-200 bg-[#F7F8FA] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`rounded-full p-1.5 cursor-pointer transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#0062FF] shadow-2xs'
                      : 'text-zinc-500 hover:text-[#111827]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`rounded-full p-1.5 cursor-pointer transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-[#0062FF] shadow-2xs'
                      : 'text-zinc-500 hover:text-[#111827]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid / List */}
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <EmptyState
              title="Could not load products"
              description={error}
              actionLabel="Retry"
              onAction={fetchProducts}
            />
          ) : !data || data.products.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try adjusting your brand, price range, or availability filters to discover more hardware."
              actionLabel="Reset All Filters"
              onAction={resetAllFilters}
            />
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'
                    : 'space-y-3.5'
                }
              >
                {data.products.map((product) => (
                  <ProductCard key={product.id} product={product} view={viewMode} />
                ))}
              </div>

              <Pagination
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                onPageChange={(nextPage) => {
                  updateParams({ page: String(nextPage) }, false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#111827]/45 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] bg-[#F7F8FA] h-full overflow-y-auto nx-scroll p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-[#111827]">Filter Products</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-full bg-white p-1.5 text-zinc-600 border border-zinc-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {SidebarContent}
          </aside>
        </div>
      )}
    </div>
  );
}
