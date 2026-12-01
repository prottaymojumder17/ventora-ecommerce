'use client';
import Link from 'next/link';
import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/ProductCard';
import { Heart, ArrowRight } from 'lucide-react';

export default function WishlistPage() {
  const { wishlistItems } = useWishlist();

  return (
    <main className="bg-background min-h-screen pb-20 pt-10 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
        <div className="flex items-center gap-3 mb-10">
          <Heart size={28} className="text-accent" />
          <h1 className="text-3xl font-light text-primary uppercase tracking-widest">
            My Wishlist
          </h1>
          <span className="bg-primary text-white text-sm px-3 py-1 rounded-full">
            {wishlistItems.length}
          </span>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="text-center py-24 bg-surface rounded-2xl border border-muted w-full shadow-sm">
            <Heart size={48} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-light text-primary mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-gray-500 mb-8">
              Save your favorite items here to buy them later.
            </p>
            <Link
              href="/shop"
              className="bg-primary text-white px-8 py-3 rounded font-medium hover:bg-black transition-colors inline-flex items-center gap-2"
            >
              Explore Products <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistItems.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
