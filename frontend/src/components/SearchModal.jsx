'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, X, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import { filterProductsList, buildShopUrl } from '@/lib/catalogFilter';

const getCategoryText = cat => {
  if (!cat) return '';
  if (typeof cat === 'string') return cat;
  if (typeof cat === 'object') return cat.name || cat.title || '';
  return '';
};

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    let active = true;

    const searchProducts = async () => {
      if (query.trim().length < 2) {
        if (active) setResults([]);
        return;
      }

      setLoading(true);

      try {
        const { data } = await api.get('/products');

        if (active && data?.success) {
          const allProducts = Array.isArray(data.products) ? data.products : [];
          const filtered = filterProductsList(allProducts, {
            search: query.trim()
          });
          setResults(filtered.slice(0, 5));
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    const debounce = setTimeout(searchProducts, 300);

    return () => {
      active = false;
      clearTimeout(debounce);
    };
  }, [query]);

  if (!isOpen) return null;

  const trimmedQuery = query.trim();

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 flex items-start justify-center pt-20 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-muted animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 pb-4 bg-background border-b border-muted">
          <div className="flex justify-end mb-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="group p-2 rounded-full text-gray-400
              hover:text-red-500 hover:bg-red-50
              transition-all duration-300 ease-out
              hover:rotate-90 hover:scale-110
              active:scale-90"
            >
              <X
                size={22}
                strokeWidth={2}
                className="transition-transform duration-300"
              />
            </button>
          </div>

          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-300"
            />

            <input
              type="text"
              autoFocus
              placeholder="Search for products, categories..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-surface
              border border-muted rounded-xl
              focus:outline-none focus:border-accent
              focus:ring-4 focus:ring-accent/10
              text-primary text-lg
              placeholder:text-gray-400
              transition-all duration-300"
            />
          </div>
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4">
          {loading ? (
            <div className="text-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : trimmedQuery.length < 2 ? (
            <p className="text-center text-gray-500 py-10">
              Type at least 2 characters to search...
            </p>
          ) : results.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-gray-500">
                No products found for "{trimmedQuery}"
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="inline-block text-xs font-semibold text-accent hover:underline"
              >
                Browse all products in Shop
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-2 mb-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Products
                </p>
                <Link
                  href={`/shop?search=${encodeURIComponent(trimmedQuery)}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  See all in Shop <ArrowRight size={13} />
                </Link>
              </div>

              {results.map(product => (
                <Link
                  key={product._id}
                  href={`/product/${product.slug || product._id}`}
                  onClick={onClose}
                  className="flex items-center gap-4 p-3 rounded-xl
                  hover:bg-muted/70 hover:shadow-sm
                  hover:translate-x-1
                  transition-all duration-300 ease-out group"
                >
                  <div className="w-16 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={
                        product.images?.[0] ||
                        'https://images.unsplash.com/photo-1523381210434-271e8be1f52b'
                      }
                      alt={product.name}
                      className="w-full h-full object-cover
                      group-hover:scale-110
                      transition-transform duration-500"
                    />
                  </div>

                  <div className="flex-grow">
                    <p className="text-xs text-gray-500">
                      {getCategoryText(product.category)}
                    </p>

                    <h4
                      className="font-medium text-primary
                      group-hover:text-accent transition-colors duration-300"
                    >
                      {product.name}
                    </h4>

                    <p className="font-semibold text-primary text-sm mt-1">
                      ৳{Number(product.price || 0).toLocaleString()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
