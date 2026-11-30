'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import ProductCard from './ProductCard';

export default function FlashSale() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        if (data.success) {
          // Filter products that have a discount
          const discounted = data.products.filter(p => p.discountPrice > 0);
          setProducts(discounted.slice(0, 4)); // Show top 4
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchProducts();
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-10 my-6">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-2xl font-bold text-red-500 uppercase tracking-widest">
          Flash Sale
        </h2>
        <div className="h-[2px] bg-red-200 flex-grow"></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
