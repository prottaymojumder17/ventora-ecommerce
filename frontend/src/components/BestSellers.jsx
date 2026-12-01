'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import ProductCard from './ProductCard';

export default function BestSellers() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        if (data.success && Array.isArray(data.products)) {
          // For now, just pick 4 random products to simulate "Best Sellers"
          const shuffled = [...data.products].sort(() => 0.5 - Math.random());
          setProducts(shuffled.slice(0, 4));
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, []);

  return (
    <section className="container-custom py-16">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-light text-primary mb-2">
            Best Sellers
          </h2>
          <p className="text-gray-500 text-sm">Our most popular picks</p>
        </div>
        <Link
          href="/shop"
          className="text-sm font-medium border-b border-primary pb-1 hover:text-accent hover:border-accent transition-colors"
        >
          View All
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 bg-surface rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-500">No best sellers found.</p>
        </div>
      )}
    </section>
  );
}
