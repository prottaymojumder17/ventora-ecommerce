'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { buildShopUrl, matchesCategory } from '@/lib/catalogFilter';
import ProductCard from './ProductCard';

export default function RelatedProducts({
  categoryId,
  categoryName = '',
  currentProductId
}) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;

    const fetchRelated = async () => {
      try {
        const { data } = await api.get('/products');
        if (!active || !data?.success) return;

        const allProducts = Array.isArray(data.products) ? data.products : [];
        const withoutCurrent = allProducts.filter(
          p => p._id !== currentProductId
        );

        let related = withoutCurrent.filter(p => {
          const sameId =
            categoryId &&
            (p.category?._id === categoryId || p.category === categoryId);
          const sameName = categoryName && matchesCategory(p, categoryName);
          return Boolean(sameId || sameName);
        });

        if (related.length < 4) {
          const remaining = withoutCurrent.filter(
            p => !related.some(r => r._id === p._id)
          );
          related = [...related, ...remaining].slice(0, 4);
        } else {
          related = related.slice(0, 4);
        }

        setProducts(related);
      } catch (error) {
        console.error('Error fetching related products:', error);
      }
    };

    if (categoryId || categoryName || currentProductId) {
      fetchRelated();
    }

    return () => {
      active = false;
    };
  }, [categoryId, categoryName, currentProductId]);

  if (products.length === 0) return null;

  const viewAllHref = categoryName
    ? buildShopUrl({ category: categoryName })
    : '/shop';

  return (
    <section className="py-10">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-light text-primary mb-2">
            You May Also Like
          </h2>
          <p className="text-gray-500 text-sm">Discover similar styles</p>
        </div>
        <Link
          href={viewAllHref}
          className="text-sm font-medium border-b border-primary pb-1 hover:text-accent hover:border-accent transition-colors"
        >
          View All
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
