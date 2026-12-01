'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { filterProductsList, buildShopUrl } from '@/lib/catalogFilter';
import { X, SlidersHorizontal } from 'lucide-react';

function ShopCatalogInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const filters = useMemo(
    () => ({
      category: searchParams.get('category') || '',
      sub: searchParams.get('sub') || '',
      tag: searchParams.get('tag') || '',
      search: searchParams.get('search') || '',
      sale: searchParams.get('sale') === 'true',
      sort: searchParams.get('sort') || 'default'
    }),
    [searchParams]
  );

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const { data } = await api.get('/products', {
          params: { _t: Date.now() },
          headers: { 'Cache-Control': 'no-cache' }
        });
        if (active && data?.success) {
          setProducts(Array.isArray(data.products) ? data.products : []);
        }
      } catch (err) {
        if (!active) return;
        const status = err?.response?.status;
        if (status === 429) {
          setErrorMsg(
            'Too many requests (429). Please wait a moment and refresh.'
          );
        } else {
          setErrorMsg('Failed to load products right now.');
          console.error('Failed to load shop products:', err);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, [
    filters.category,
    filters.sub,
    filters.tag,
    filters.search,
    filters.sale
  ]);

  const filteredProducts = useMemo(
    () => filterProductsList(products, filters),
    [products, filters]
  );

  const handleSortChange = nextSort => {
    router.push(
      buildShopUrl({
        category: filters.category,
        sub: filters.sub,
        tag: filters.tag,
        search: filters.search,
        sale: filters.sale,
        sort: nextSort
      })
    );
  };

  const hasActiveFilters = Boolean(
    filters.category ||
    filters.sub ||
    filters.tag ||
    filters.search ||
    filters.sale
  );

  const pageHeading = useMemo(() => {
    if (filters.sub && filters.category) {
      return `${filters.category} — ${filters.sub}`;
    }
    if (filters.sub) return filters.sub;
    if (filters.category) return filters.category;
    if (filters.tag) return `Collection: ${filters.tag}`;
    if (filters.sale) return 'Sale & Offers';
    if (filters.search) return `Search: "${filters.search}"`;
    return 'All Products';
  }, [filters]);

  return (
    <main className="bg-background min-h-screen w-full pb-20">
      {/* Header Banner */}
      <div className="bg-primary text-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1600px] mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-light mb-2">
            {pageHeading}
          </h1>
          <p className="text-gray-300 text-sm max-w-xl mx-auto">
            Browse curated items filtered by your selected category,
            sub-section, or search query.
          </p>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto pt-8">
        {/* Filter Status & Sort Bar */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-gray-700 mr-1">
              <SlidersHorizontal size={14} />
              {loading
                ? 'Loading products...'
                : `${filteredProducts.length} ${
                    filteredProducts.length === 1 ? 'product' : 'products'
                  }`}
            </span>

            {filters.category && (
              <Link
                href={buildShopUrl({
                  sub: filters.sub,
                  tag: filters.tag,
                  search: filters.search,
                  sale: filters.sale,
                  sort: filters.sort
                })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 font-medium hover:bg-gray-200"
              >
                Category: {filters.category} <X size={12} />
              </Link>
            )}

            {filters.sub && (
              <Link
                href={buildShopUrl({
                  category: filters.category,
                  tag: filters.tag,
                  search: filters.search,
                  sale: filters.sale,
                  sort: filters.sort
                })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 font-medium hover:bg-red-100"
              >
                Sub: {filters.sub} <X size={12} />
              </Link>
            )}

            {filters.tag && (
              <Link
                href={buildShopUrl({
                  category: filters.category,
                  sub: filters.sub,
                  search: filters.search,
                  sale: filters.sale,
                  sort: filters.sort
                })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-medium hover:bg-amber-100"
              >
                Tag: {filters.tag} <X size={12} />
              </Link>
            )}

            {filters.sale && (
              <Link
                href={buildShopUrl({
                  category: filters.category,
                  sub: filters.sub,
                  tag: filters.tag,
                  search: filters.search,
                  sort: filters.sort
                })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium hover:bg-emerald-100"
              >
                Sale <X size={12} />
              </Link>
            )}

            {filters.search && (
              <Link
                href={buildShopUrl({
                  category: filters.category,
                  sub: filters.sub,
                  tag: filters.tag,
                  sale: filters.sale,
                  sort: filters.sort
                })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-medium hover:bg-blue-100"
              >
                Search: {filters.search} <X size={12} />
              </Link>
            )}

            {hasActiveFilters && (
              <Link
                href="/shop"
                className="text-red-600 font-semibold hover:underline ml-1"
              >
                Reset all
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <label htmlFor="shop-sort" className="text-xs text-gray-500">
              Sort by:
            </label>
            <select
              id="shop-sort"
              value={filters.sort}
              onChange={e => handleSortChange(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-800 focus:outline-none"
            >
              <option value="default">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
          </div>
        ) : errorMsg ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-red-200 px-4">
            <p className="text-red-600 text-base font-medium mb-4">
              {errorMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-black transition-colors"
            >
              Reload Page
            </button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200/80 px-4">
            <p className="text-gray-600 text-base mb-4">
              No matching products found for this selection.
            </p>
            <Link
              href="/shop"
              className="bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-black transition-colors inline-block"
            >
              Show All Products
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
        </div>
      }
    >
      <ShopCatalogInner />
    </Suspense>
  );
}
