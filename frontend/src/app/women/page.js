'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import api from '@/lib/api';
import Link from 'next/link';
import { filterProductsList } from '@/lib/catalogFilter';

function WomenCatalogContent() {
  const searchParams = useSearchParams();
  const subQuery = searchParams.get('sub') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        if (data.success) {
          setProducts(data.products || []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(
    () =>
      filterProductsList(products, {
        category: 'women',
        sub: subQuery
      }),
    [products, subQuery]
  );

  return (
    <main className="bg-background min-h-screen w-full">
      <div className="bg-primary text-white py-2">
        <div className="container-custom text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-4">
            {subQuery ? `Women's ${subQuery}` : "Women's Collection"}
          </h1>
          <p className="text-gray-300 max-w-lg mx-auto">
            Discover elegant and timeless pieces designed for the modern woman.
          </p>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-surface rounded-xl border border-muted">
            <p className="text-gray-500 text-lg mb-4">
              {subQuery
                ? `No "${subQuery}" products found for Women yet.`
                : 'No products found for Women yet.'}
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

export default function WomenPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      }
    >
      <WomenCatalogContent />
    </Suspense>
  );
}
