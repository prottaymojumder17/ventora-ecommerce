'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import ProductCard from './ProductCard';

export default function PopularProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchProducts = async (isRetry = false) => {
      let wasTimeout = false;
      try {
        const { data } = await api.get('/products');
        if (active && data?.success) {
          const list = Array.isArray(data.products) ? data.products : [];
          setProducts(list.slice(0, 4));
        }
      } catch (err) {
        if (!active) return;
        wasTimeout = err?.code === 'ECONNABORTED';
        if (wasTimeout && !isRetry) {
          setTimeout(() => {
            if (active) fetchProducts(true);
          }, 1500);
          return;
        }
        console.warn('Error fetching popular products:', err?.message || err);
      } finally {
        if (active && (!wasTimeout || isRetry)) {
          setLoading(false);
        }
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="w-full py-12 sm:py-16 my-8 sm:my-10 bg-surface rounded-2xl border border-muted shadow-sm px-4 sm:px-6 lg:px-10">
      <div className="flex justify-between items-end mb-8 sm:mb-10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-light text-primary mb-1.5">
            Popular Picks
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm">
            Curated just for you
          </p>
        </div>
        <Link
          href="/shop"
          className="text-xs sm:text-sm font-medium border-b border-primary pb-1 hover:text-accent hover:border-accent transition-colors"
        >
          View All
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 w-full">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
              className="h-80 rounded-xl bg-gray-100 animate-pulse border border-gray-200/70"
            />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 w-full">
          {products.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 bg-background rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-500">
            No products found. Add some from the Admin Panel.
          </p>
        </div>
      )}
    </section>
  );
}
