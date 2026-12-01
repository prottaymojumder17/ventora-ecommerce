'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, X, Ruler, ShoppingBag, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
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
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();

  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Login Prompt Modal State ('wishlist' | 'cart' | null)
  const [authModalMode, setAuthModalMode] = useState(null);

  // Quick Option Modal States
  const [isOptionModalOpen, setIsOptionModalOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [modalImage, setModalImage] = useState('');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [selectionError, setSelectionError] = useState('');

  useEffect(() => {
    if (!isOptionModalOpen && !authModalMode) return;
    const handleEsc = e => {
      if (e.key === 'Escape') {
        setIsOptionModalOpen(false);
        setAuthModalMode(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOptionModalOpen, authModalMode]);

  if (!product) return null;

  const productHref = `/product/${product.slug || product._id}`;
  const isWishlisted = isInWishlist(product._id);
  const isOutOfStock = (Number(product.stock) || 0) <= 0;

  const sizes = Array.isArray(product.sizes)
    ? product.sizes.filter(Boolean)
    : [];
  const colors = Array.isArray(product.colors)
    ? product.colors.filter(Boolean)
    : [];
  const hasOptions = sizes.length > 0 || colors.length > 0;

  const categoryName = getCategoryLabel(product.category);
  const subCategoryName = getCategoryLabel(
    product.subCategory || product.subcategory
  );

  const regularPrice = Number(product.price) || 0;
  const rawDiscountPrice = Number(product.discountPrice) || 0;
  const hasDiscount = rawDiscountPrice > 0 && rawDiscountPrice < regularPrice;

  const finalPrice = hasDiscount ? rawDiscountPrice : regularPrice;
  const discountPercent = hasDiscount
    ? Math.round(((regularPrice - rawDiscountPrice) / regularPrice) * 100)
    : 0;

  const { rating, count: reviewCount } = getRatingInfo(product);
  const hasRealRating = reviewCount > 0 && rating > 0;

  const fallbackImg =
    product.images?.[0] ||
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=500&auto=format&fit=crop';

  const hasToken =
    typeof window !== 'undefined' && Boolean(localStorage.getItem('token'));
  const isLoggedIn = Boolean(user) || (!authLoading && hasToken);

  const handleWishlist = e => {
    e.preventDefault();
    e.stopPropagation();

    if (!isLoggedIn) {
      setAuthModalMode('wishlist');
      return;
    }

    toggleWishlist(product);
    setToastMsg(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    setShowToast(true);
  };

  const openQuickSelectModal = e => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    if (!isLoggedIn) {
      setAuthModalMode('cart');
      return;
    }

    if (!hasOptions) {
      addToCart(product, 1, '', '');
      setToastMsg('Added to cart!');
      setShowToast(true);
      return;
    }

    setSelectedSize('');
    setSelectedColor('');
    setQuantity(1);
    setModalImage(fallbackImg);
    setShowSizeGuide(false);
    setSelectionError('');
    setIsOptionModalOpen(true);
  };

  const handleModalColorSelect = color => {
    setSelectedColor(color);
    setSelectionError('');
    const colorLower = String(color || '').toLowerCase();
    const images = Array.isArray(product.images) ? product.images : [];
    const matchingImage = images.find(img =>
      String(img || '')
        .toLowerCase()
        .includes(colorLower)
    );
    if (matchingImage) {
      setModalImage(matchingImage);
    }
  };

  const handleConfirmAddToCart = () => {
    if (!isLoggedIn) {
      setIsOptionModalOpen(false);
      setAuthModalMode('cart');
      return;
    }
    if (sizes.length > 0 && !selectedSize) {
      setSelectionError('Please choose a size first');
      return;
    }
    if (colors.length > 0 && !selectedColor) {
      setSelectionError('Please choose a color first');
      return;
    }

    addToCart(product, quantity, selectedSize, selectedColor);
    setIsOptionModalOpen(false);
    setToastMsg(
      `Added to cart${
        selectedSize || selectedColor
          ? ` (${[selectedSize, selectedColor].filter(Boolean).join(', ')})`
          : ''
      }!`
    );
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
            src={fallbackImg}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {discountPercent > 0 && (
            <span className="absolute top-3 left-3 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">
              -{discountPercent}%
            </span>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-sm">
              <span className="bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full uppercase tracking-wider">
                Stock Out
              </span>
            </div>
          )}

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

              {!isOutOfStock && (Number(product.stock) || 0) < 10 && (
                <span className="text-xs text-red-500 font-medium">
                  Only {product.stock} left
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={openQuickSelectModal}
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

      {/* Login Required Popup Modal (Wishlist & Cart) */}
      {authModalMode && (
        <div
          onClick={() => setAuthModalMode(null)}
          className="fixed inset-0 z-[210] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-slide-down"
          >
            <div className="bg-[#2c3645] text-white px-5 py-4 flex items-center justify-between">
              <span className="w-7" />
              <h3 className="text-base font-semibold tracking-wide">
                {authModalMode === 'wishlist'
                  ? 'Save to Wishlist'
                  : 'Login to Add to Cart'}
              </h3>
              <button
                type="button"
                onClick={() => setAuthModalMode(null)}
                aria-label="Close login prompt"
                className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white/90 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-8 text-center">
              <div className="w-20 h-20 rounded-full bg-gray-100 mx-auto mb-5 flex items-center justify-center">
                {authModalMode === 'wishlist' ? (
                  <Heart size={36} className="text-[#ff4d6d] fill-[#ff4d6d]" />
                ) : (
                  <ShoppingBag size={36} className="text-[#2c3645]" />
                )}
              </div>

              <h4 className="text-xl font-semibold text-gray-900 mb-2">
                {authModalMode === 'wishlist'
                  ? 'Login to Save Your Favorites'
                  : 'Login to Continue Shopping'}
              </h4>

              <p className="text-sm text-gray-500 max-w-xs mx-auto mb-7 leading-relaxed">
                {authModalMode === 'wishlist'
                  ? 'Create a wishlist to save items you love and access them anytime.'
                  : 'Sign in to add items to your cart, manage variants, and place your order.'}
              </p>

              <button
                type="button"
                onClick={() => {
                  const target = authModalMode;
                  setAuthModalMode(null);
                  router.push(
                    `/login?redirect=${encodeURIComponent(productHref)}&action=${target}`
                  );
                }}
                className="w-full py-3.5 rounded-xl bg-[#27313f] hover:bg-[#1a212b] text-white text-sm font-semibold tracking-wide shadow-md transition-colors"
              >
                Login Now
              </button>

              <p className="text-xs text-gray-500 mt-4">
                New here?{' '}
                <Link
                  href="/register"
                  onClick={() => setAuthModalMode(null)}
                  className="text-[#ff4d6d] font-medium hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Select Options Modal */}
      {isOptionModalOpen && (
        <div
          onClick={() => setIsOptionModalOpen(false)}
          className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-slide-down"
          >
            <div className="bg-[#1e2631] text-white px-5 py-3.5 flex items-center justify-between">
              <span className="w-7" />
              <h3 className="text-sm sm:text-base font-semibold tracking-wide">
                Select Options
              </h3>
              <button
                type="button"
                onClick={() => setIsOptionModalOpen(false)}
                aria-label="Close options modal"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-5 sm:p-6 max-h-[82vh] overflow-y-auto">
              <div className="flex flex-col items-center text-center">
                <div className="w-44 h-48 sm:w-52 sm:h-56 rounded-2xl bg-gray-50 border border-gray-200/80 shadow-sm overflow-hidden mb-3.5">
                  <img
                    src={modalImage || fallbackImg}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <Link
                  href={productHref}
                  onClick={() => setIsOptionModalOpen(false)}
                  className="text-base font-semibold text-gray-900 hover:text-red-500 transition-colors line-clamp-2"
                >
                  {product.name}
                </Link>

                <div className="flex items-center justify-center gap-2 mt-1">
                  <span className="text-lg font-bold text-primary">
                    ৳{finalPrice.toLocaleString()}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs text-gray-400 line-through">
                      ৳{regularPrice.toLocaleString()}
                    </span>
                  )}
                </div>

                {sizes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(prev => !prev)}
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-gray-600 underline hover:text-primary"
                  >
                    <Ruler size={13} />
                    {showSizeGuide ? 'Hide Size Guide' : 'Size Guide'}
                  </button>
                )}

                {showSizeGuide && (
                  <div className="w-full mt-3 overflow-x-auto rounded-xl border border-gray-200 text-xs">
                    <table className="w-full text-center border-collapse">
                      <thead className="bg-gray-50 text-gray-700 font-semibold">
                        <tr>
                          <th className="py-1.5 px-2 border-b">Size</th>
                          <th className="py-1.5 px-2 border-b">Chest (in)</th>
                          <th className="py-1.5 px-2 border-b">Length (in)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-gray-600">
                        <tr>
                          <td className="py-1.5 font-medium">S</td>
                          <td>36-38</td>
                          <td>27</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 font-medium">M</td>
                          <td>38-40</td>
                          <td>28</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 font-medium">L</td>
                          <td>40-42</td>
                          <td>29</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 font-medium">XL</td>
                          <td>42-44</td>
                          <td>30</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 my-4" />

              {sizes.length > 0 && (
                <div className="text-center mb-4">
                  <p className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2.5">
                    Choose Size
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {sizes.map(size => {
                      const active = selectedSize === size;
                      return (
                        <button
                          type="button"
                          key={size}
                          onClick={() => {
                            setSelectedSize(size);
                            setSelectionError('');
                          }}
                          className={`min-w-[44px] h-10 px-3 rounded-lg border text-xs font-semibold transition-all ${
                            active
                              ? 'bg-[#111827] text-white border-[#111827] shadow-sm'
                              : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {colors.length > 0 && (
                <div className="text-center mb-4">
                  <p className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2.5">
                    Choose Color
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {colors.map(color => {
                      const active = selectedColor === color;
                      return (
                        <button
                          type="button"
                          key={color}
                          onClick={() => handleModalColorSelect(color)}
                          className={`px-3.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                            active
                              ? 'bg-[#111827] text-white border-[#111827] shadow-sm'
                              : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          {active && <Check size={12} />}
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-center gap-3 mb-4">
                <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Qty:
                </span>
                <div className="inline-flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="w-9 text-center text-xs font-bold text-gray-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity(q =>
                        Math.min(Number(product.stock) || 99, q + 1)
                      )
                    }
                    className="px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
              </div>

              {selectionError && (
                <p className="text-center text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg py-1.5 px-3 mb-3">
                  {selectionError}
                </p>
              )}

              <button
                type="button"
                onClick={handleConfirmAddToCart}
                className="w-full py-3 rounded-xl bg-[#111827] hover:bg-black text-white text-sm font-semibold tracking-wide flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <ShoppingBag size={16} />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </>
  );
}
