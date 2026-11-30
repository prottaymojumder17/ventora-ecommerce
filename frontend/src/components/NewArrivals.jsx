'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import ProductCard from './ProductCard';

export default function NewArrivals() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        if (data.success) {
          // Get the latest 4 products (assuming API returns newest first or we just take the last 4)
          setProducts(data.products.slice(-4).reverse());
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, []);

  return (
    <section className="container-custom py-16 bg-surface rounded-2xl my-10 border border-muted shadow-sm">
      <div className="flex justify-between items-end mb-10 px-6">
        <div>
          <h2 className="text-3xl font-light text-primary mb-2">
            New Arrivals
          </h2>
          <p className="text-gray-500 text-sm">Fresh styles just dropped</p>
        </div>
        <Link
          href="/shop"
          className="text-sm font-medium border-b border-primary pb-1 hover:text-accent hover:border-accent transition-colors"
        >
          View All
        </Link>
      </div>

      <div className="px-6">
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-background rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">No new products added yet.</p>
          </div>
        )}
      </div>
    </section>
  );
}
