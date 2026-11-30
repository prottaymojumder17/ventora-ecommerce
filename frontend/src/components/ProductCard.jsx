'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { buildShopUrl } from '@/lib/catalogFilter';
import Toast from './Toast';

const getCategoryLabel = category => {
  if (!category) return '';
  if (typeof category === 'string') return category;
  if (typeof category === 'object') {
    return category.name || category.title || '';
  }
  return '';
};

const getRatingInfo = product => {
  const reviews = Array.isArray(product?.reviews) ? product.reviews : [];

  const rawCount =
    product?.numReviews ??
    product?.reviewCount ??
    product?.reviewsCount ??
    product?.totalReviews ??
    reviews.length ??
    0;

  const count = Math.max(0, Number(rawCount) || 0);

  let rawAvg =
    product?.rating ?? product?.averageRating ?? product?.avgRating ?? 0;

  if ((!rawAvg || Number(rawAvg) <= 0) && reviews.length > 0) {
    const sum = reviews.reduce(
      (acc, item) => acc + (Number(item?.rating) || 0),
      0
    );
    rawAvg = sum / reviews.length;
  }

  const avg = count > 0 ? Number(rawAvg) || 0 : 0;

  return {
    count,
    rating: Number(avg.toFixed(1))
  };
};

export default function ProductCard({ product }) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  if (!product) return null;

  const productHref = `/product/${product.slug || product._id}`;
  const isWishlisted = isInWishlist(product._id);
  const isOutOfStock = (Number(product.stock) || 0) <= 0;

  const categoryName = getCategoryLabel(product.category);
  const subCategoryName = getCategoryLabel(
    product.subCategory || product.subcategory
  );

  // Regular price = product.price | Discount price = product.discountPrice
  const regularPrice = Number(product.price) || 0;
  const rawDiscountPrice = Number(product.discountPrice) || 0;
  const hasDiscount = rawDiscountPrice > 0 && rawDiscountPrice < regularPrice;

  const finalPrice = hasDiscount ? rawDiscountPrice : regularPrice;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - rawDiscountPrice) / regularPrice) * 100)
    : 0;

  const { rating, count: reviewCount } = getRatingInfo(product);
  const hasRealRating = reviewCount > 0 && rating > 0;

  const handleWishlist = e => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    setToastMsg(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    setShowToast(true);
  };

  const handleAddToCart = e => {
    e.preventDefault();
    if (isOutOfStock) return;
    addToCart(product, 1, product.sizes?.[0] || '', product.colors?.[0] || '');
    setToastMsg('Added to cart!');
    setShowToast(true);
  };

  return (
    <>
      <div className="group relative bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col">
        <Link
          href={productHref}
          className="block relative h-72 bg-gray-100 overflow-hidden"
        >
          <img
            src={
              product.images?.[0] ||
              'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=500&auto=format&fit=crop'
            }
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Discount Badge */}
          {discountPercent > 0 && (
            <span className="absolute top-3 left-3 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
              -{discountPercent}%
            </span>
          )}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-sm">
              <span className="bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full uppercase tracking-wider">
                Stock Out
              </span>
            </div>
          )}

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
            }
            className={`absolute bottom-3 right-3 p-2 rounded-full shadow-md transition-all ${
              isWishlisted
                ? 'bg-red-500 text-white'
                : 'bg-white text-gray-600 hover:text-red-500'
            }`}
          >
            <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
        </Link>

        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            {(categoryName || subCategoryName) && (
              <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1.5">
                {categoryName && (
                  <Link
                    href={buildShopUrl({ category: categoryName })}
                    className="hover:text-red-500 transition-colors"
                  >
                    {categoryName}
                  </Link>
                )}
                {categoryName && subCategoryName && <span>/</span>}
                {subCategoryName && (
                  <Link
                    href={buildShopUrl({
                      category: categoryName,
                      sub: subCategoryName
                    })}
                    className="hover:text-red-500 transition-colors"
                  >
                    {subCategoryName}
                  </Link>
                )}
              </div>
            )}

            <Link href={productHref}>
              <h3 className="text-sm font-semibold text-primary mb-1 line-clamp-1 hover:text-accent transition-colors">
                {product.name}
              </h3>
            </Link>

            {/* Dynamic Rating (Only shown when real reviews/rating exist) */}
            {hasRealRating && (
              <div className="flex items-center gap-1 mb-2">
                <span className="text-yellow-500 text-xs">★</span>
                <span className="text-xs font-medium text-gray-700">
                  {rating.toFixed(1)}
                </span>
                <span className="text-xs text-gray-400">({reviewCount})</span>
              </div>
            )}

            <div className="flex items-center justify-between mt-3">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-primary">
                  ৳{finalPrice.toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-gray-400 line-through">
                    ৳{regularPrice.toLocaleString()}
                  </span>
                )}
              </div>

              {/* Low Stock Badge */}
              {!isOutOfStock && (Number(product.stock) || 0) < 10 && (
                <span className="text-xs text-red-500 font-medium">
                  Only {product.stock} left
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-full mt-4 py-2 rounded text-sm font-medium transition-colors ${
              isOutOfStock
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-primary text-white hover:bg-black'
            }`}
          >
            {isOutOfStock ? 'Stock Out' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </>
  );
}
