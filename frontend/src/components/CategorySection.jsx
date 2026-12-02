'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { buildShopUrl } from '@/lib/catalogFilter';

const FALLBACK_CATEGORY_IMAGE =
  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80';

export default function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async (isBackground = false) => {
    try {
      const { data } = await api.get('/categories');
      if (data?.success) {
        setCategories(Array.isArray(data.categories) ? data.categories : []);
      }
    } catch (error) {
      if (error?.response?.status !== 429) {
        console.error('Failed to fetch categories:', error);
      }
    } finally {
      if (!isBackground) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchCategories(false);

    const handleSync = () => {
      if (active) fetchCategories(true);
    };

    window.addEventListener('ventora-nav-updated', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      active = false;
      window.removeEventListener('ventora-nav-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [fetchCategories]);

  if (loading) {
    return (
      <section className="py-10 sm:py-12 w-full px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 w-full">
          {[0, 1, 2, 3].map(idx => (
            <div
              key={idx}
              className="h-48 rounded-2xl bg-[#f5eee4]/70 border border-[#e6d7c3] animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (!categories.length) {
    return null;
  }

  return (
    <section className="py-10 sm:py-12 w-full px-4 sm:px-6 lg:px-10">
      <div className="flex items-end justify-between mb-6 sm:mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-light text-[#30251f]">
            Shop by Category
          </h2>
          <p className="text-xs sm:text-sm text-[#7c675a] mt-1">
            Explore curated collections
          </p>
        </div>
        <Link
          href="/shop"
          className="text-xs sm:text-sm font-medium border-b border-[#30251f] pb-1 text-[#30251f] hover:text-[#a93226] hover:border-[#a93226] transition-colors"
        >
          View All
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 w-full">
        {categories.map(cat => {
          const catName = cat?.name || cat?.title || 'Category';
          const imgSrc =
            cat?.image ||
            cat?.imageUrl ||
            cat?.thumbnail ||
            FALLBACK_CATEGORY_IMAGE;

          return (
            <Link
              key={cat._id || catName}
              href={buildShopUrl({ category: catName })}
              className="group relative flex flex-col justify-end h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#e6d7c3] bg-[#f5eee4] hover:shadow-md hover:border-[#d4be9f] transition-all"
            >
              <img
                src={imgSrc}
                alt={catName}
                onError={e => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_CATEGORY_IMAGE;
                }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  maxWidth: 'none',
                  objectFit: 'cover',
                  objectPosition: 'center'
                }}
                className="group-hover:scale-105 transition-transform duration-300"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
              />

              <div className="relative z-10 px-4 py-3.5 flex items-center justify-between gap-2 text-white">
                <p className="font-semibold text-sm sm:text-base truncate">
                  {catName}
                </p>
                <span className="text-xs text-white/90 group-hover:translate-x-0.5 transition-all shrink-0">
                  →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
