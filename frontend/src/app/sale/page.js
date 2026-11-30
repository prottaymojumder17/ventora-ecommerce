'use client';
import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import api from '@/lib/api';
import Link from 'next/link';
import { Tag } from 'lucide-react';

export default function SalePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        if (data.success) {
          const saleProducts = data.products.filter(p => p.discountPrice > 0);
          setProducts(saleProducts);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <main className="bg-background min-h-screen w-full pb-20">
      <div className="bg-red-600 text-white py-2">
        <div className="container-custom text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-4 flex items-center justify-center gap-3">
            <Tag size={40} /> Mega Sale
          </h1>
          <p className="text-red-100 max-w-lg mx-auto text-lg">
            Up to 50% off on selected items. Limited time offer!
          </p>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-surface rounded-xl border border-muted">
            <p className="text-gray-500 text-lg mb-4">
              No products on sale right now.
            </p>
            <Link
              href="/shop"
              className="bg-primary text-white px-6 py-2 rounded font-medium hover:bg-black transition-colors inline-block"
            >
              View All Products
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
