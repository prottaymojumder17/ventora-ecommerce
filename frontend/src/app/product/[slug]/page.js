'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingBag,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Star,
  Ruler,
  ChevronRight,
  Zap,
  Image as ImageIcon,
  X
} from 'lucide-react';
import api from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { buildShopUrl } from '@/lib/catalogFilter';
import RelatedProducts from '@/components/RelatedProducts';
import Toast from '@/components/Toast';
import { formatPrice } from '@/lib/formatPrice';

const extractCategoryName = cat => {
  if (!cat) return '';
  if (typeof cat === 'string') return cat;
  if (typeof cat === 'object') return cat.name || cat.title || '';
  return '';
};

const getProductRatingSummary = product => {
  const reviews = Array.isArray(product?.reviews) ? product.reviews : [];
  const rawCount =
    product?.numReviews ??
    product?.reviewCount ??
    product?.reviewsCount ??
    reviews.length ??
    0;
  const count = Math.max(0, Number(rawCount) || 0);

  let rawAvg = product?.rating ?? product?.averageRating ?? 0;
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

const formatDescriptionHtml = rawDesc => {
  const str = String(rawDesc || '').trim();
  if (!str) return '';
  const hasHtmlTag = /<\/?[a-z][\s\S]*>/i.test(str);
  if (hasHtmlTag) {
    return str
      .replace(
        /\s+(dir|data-path-to-node|data-index-in-node|class|style)=["'][^"']*["']/gi,
        ''
      )
      .trim();
  }
  return str
    .split(/\n+/)
    .filter(line => line.trim())
    .map(line => `<p>${line.trim()}</p>`)
    .join('');
};

const checkIsLoggedIn = user => {
  if (user && (user._id || user.email || user.name)) return true;
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (
      token &&
      token !== 'null' &&
      token !== 'undefined' &&
      token.trim() !== ''
    ) {
      return true;
    }
  }
  return false;
};

export default function ProductDetailsPage() {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const { slug } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [activeTab, setActiveTab] = useState('details');
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Hover-based Cursor Zoom state
  const [isHoverZoomed, setIsHoverZoomed] = useState(false);
  const [cursorOrigin, setCursorOrigin] = useState({ x: 50, y: 50 });

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewImage, setReviewImage] = useState(null);

  useEffect(() => {
    let active = true;

    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products');
        if (!active) return;
        if (data?.success) {
          const list = Array.isArray(data.products) ? data.products : [];
          const found = list.find(p => p.slug === slug || p._id === slug);
          setProduct(found || null);
          const initialImg =
            found?.images?.[0] || found?.image || found?.imageUrl || '';
          if (initialImg) {
            setActiveImage(prev => prev || initialImg);
          }
        }
      } catch (error) {
        if (active) console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const handleEsc = e => {
      if (e.key === 'Escape' && authModalMode) {
        setAuthModalMode(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [authModalMode]);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get('/products');
      if (data?.success) {
        const list = Array.isArray(data.products) ? data.products : [];
        const found = list.find(p => p.slug === slug || p._id === slug);
        setProduct(found || null);
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <main className="bg-background min-h-screen pb-20 pt-24">
        <div className="container-custom">
          <div className="bg-surface rounded-2xl border border-muted shadow-sm p-6 md:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-[420px] rounded-xl bg-gray-100 animate-pulse" />
            <div className="space-y-4 py-4">
              <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
              <div className="h-9 w-3/4 bg-gray-100 rounded animate-pulse" />
              <div className="h-8 w-36 bg-gray-100 rounded animate-pulse" />
              <div className="h-24 w-full bg-gray-100 rounded animate-pulse" />
              <div className="h-12 w-full bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="bg-background min-h-screen pb-20 pt-24 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-light mb-4">Product not found</h2>
        <Link href="/shop" className="text-accent underline">
          Back to Shop
        </Link>
      </main>
    );
  }

  const isWishlisted = isInWishlist(product._id);
  const isOutOfStock = (Number(product.stock) || 0) <= 0;
  const isLowStock =
    (Number(product.stock) || 0) > 0 && (Number(product.stock) || 0) < 10;

  const categoryName = extractCategoryName(product.category);
  const subCategoryName = extractCategoryName(
    product.subCategory || product.subcategory
  );

  const regularPrice = Number(product.price) || 0;
  const rawDiscountPrice = Number(product.discountPrice) || 0;
  const hasDiscount = rawDiscountPrice > 0 && rawDiscountPrice < regularPrice;
  const finalPrice = hasDiscount ? rawDiscountPrice : regularPrice;

  const { rating: avgRating, count: reviewCount } =
    getProductRatingSummary(product);
  const hasRealRating = reviewCount > 0 && avgRating > 0;
  const descriptionHtml = formatDescriptionHtml(product.description);

  const updateCursorOrigin = e => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setCursorOrigin({ x, y });
  };

  const handleImageMouseEnter = e => {
    updateCursorOrigin(e);
    setIsHoverZoomed(true);
  };

  const handleImageMouseMove = e => {
    updateCursorOrigin(e);
    if (!isHoverZoomed) setIsHoverZoomed(true);
  };

  const handleImageMouseLeave = () => {
    setIsHoverZoomed(false);
    setCursorOrigin({ x: 50, y: 50 });
  };

  const handleColorChange = color => {
    setSelectedColor(color);
    const colorLower = String(color || '').toLowerCase();
    const images = Array.isArray(product.images) ? product.images : [];
    const matchingImage = images.find(img =>
      String(img || '')
        .toLowerCase()
        .includes(colorLower)
    );
    if (matchingImage) {
      setActiveImage(matchingImage);
    } else if (images.length > 1) {
      setActiveImage(images[1]);
    }
  };

  const validateSelection = () => {
    if (isOutOfStock) {
      setToastMsg('Product is out of stock');
      setShowToast(true);
      return false;
    }
    if (product.sizes?.length > 0 && !selectedSize) {
      setToastMsg('Please select a size first');
      setShowToast(true);
      return false;
    }
    if (product.colors?.length > 0 && !selectedColor) {
      setToastMsg('Please select a color first');
      setShowToast(true);
      return false;
    }
    return true;
  };

  const handleAddToCart = e => {
    if (e?.preventDefault) e.preventDefault();
    if (!checkIsLoggedIn(user)) {
      setAuthModalMode('cart');
      return;
    }
    if (!validateSelection()) return;
    addToCart(product, quantity, selectedSize, selectedColor);
    setToastMsg('Added to cart successfully!');
    setShowToast(true);
  };

  const handleBuyNow = e => {
    if (e?.preventDefault) e.preventDefault();
    if (!checkIsLoggedIn(user)) {
      setAuthModalMode('cart');
      return;
    }
    if (!validateSelection()) return;
    addToCart(product, quantity, selectedSize, selectedColor);
    router.push('/checkout');
  };

  const handleWishlistClick = e => {
    if (e?.preventDefault) e.preventDefault();
    if (!checkIsLoggedIn(user)) {
      setAuthModalMode('wishlist');
      return;
    }
    toggleWishlist(product);
    setToastMsg(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    setShowToast(true);
  };

  const handleSubmitReview = async e => {
    e.preventDefault();
    if (!checkIsLoggedIn(user)) {
      setAuthModalMode('cart');
      return;
    }
    if (!comment.trim()) {
      setToastMsg('Please write a comment');
      setShowToast(true);
      return;
    }

    setReviewLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await api.post(
        `/products/${product._id}/reviews`,
        { rating, comment },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined
        }
      );

      if (data?.product) {
        setProduct(data.product);
      }

      setToastMsg('Review submitted successfully!');
      setShowToast(true);
      setComment('');
      setRating(5);
      setReviewImage(null);
      await fetchProduct();
    } catch (error) {
      setToastMsg(error.response?.data?.message || 'Failed to submit review');
      setShowToast(true);
    } finally {
      setReviewLoading(false);
    }
  };

  const currentPath = `/product/${product.slug || product._id}`;
  const rawImages = Array.isArray(product.images)
    ? product.images.filter(Boolean)
    : [];
  const fallbackImg =
    product.image ||
    product.imageUrl ||
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b';
  const galleryImages = rawImages.length > 0 ? rawImages : [fallbackImg];
  const currentMainImage = activeImage || galleryImages[0] || fallbackImg;

  return (
    <main className="bg-background min-h-screen pb-20 pt-24">
      <div className="container-custom">
        <div className="text-sm text-gray-500 mb-8 flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <ChevronRight size={14} />
          <Link href="/shop" className="hover:text-primary">
            Shop
          </Link>
          {categoryName && (
            <>
              <ChevronRight size={14} />
              <Link
                href={buildShopUrl({ category: categoryName })}
                className="hover:text-primary"
              >
                {categoryName}
              </Link>
            </>
          )}
          {subCategoryName && (
            <>
              <ChevronRight size={14} />
              <Link
                href={buildShopUrl({
                  category: categoryName,
                  sub: subCategoryName
                })}
                className="hover:text-primary"
              >
                {subCategoryName}
              </Link>
            </>
          )}
          <ChevronRight size={14} />
          <span className="text-primary font-medium truncate">
            {product.name}
          </span>
        </div>

        <div className="bg-surface rounded-2xl border border-muted shadow-sm overflow-hidden mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <div className="p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-muted bg-gray-50 flex flex-col items-center">
              <div
                onMouseEnter={handleImageMouseEnter}
                onMouseMove={handleImageMouseMove}
                onMouseLeave={handleImageMouseLeave}
                className="w-full max-w-md aspect-square rounded-xl overflow-hidden mb-4 bg-white border border-muted relative select-none cursor-zoom-in"
              >
                <img
                  src={currentMainImage}
                  alt={product.name}
                  style={{
                    transformOrigin: `${cursorOrigin.x}% ${cursorOrigin.y}%`,
                    transform: isHoverZoomed ? 'scale(1.85)' : 'scale(1)'
                  }}
                  className="w-full h-full object-cover object-center transition-transform duration-150 ease-out"
                />

                {isOutOfStock && (
                  <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-sm z-20 pointer-events-none">
                    <span className="bg-red-500 text-white text-lg font-bold px-6 py-3 rounded-full uppercase tracking-wider">
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              <div className="w-full max-w-md flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                {galleryImages.map((img, idx) => {
                  const isSelected = currentMainImage === img;
                  return (
                    <button
                      type="button"
                      key={`${img}-${idx}`}
                      onClick={() => setActiveImage(img)}
                      aria-label={`View image ${idx + 1} of ${product.name}`}
                      className={`w-16 h-20 sm:w-[72px] sm:h-[88px] flex-shrink-0 rounded-lg overflow-hidden border-2 bg-white transition-all ${
                        isSelected
                          ? 'border-accent ring-2 ring-accent/20'
                          : 'border-gray-200 hover:border-gray-400'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-6 md:p-10 flex flex-col justify-center">
              {(categoryName || subCategoryName) && (
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {categoryName && (
                    <Link
                      href={buildShopUrl({ category: categoryName })}
                      className="text-accent font-semibold text-xs tracking-widest uppercase hover:underline"
                    >
                      {categoryName}
                    </Link>
                  )}
                  {categoryName && subCategoryName && (
                    <span className="text-gray-400 text-xs">/</span>
                  )}
                  {subCategoryName && (
                    <Link
                      href={buildShopUrl({
                        category: categoryName,
                        sub: subCategoryName
                      })}
                      className="text-gray-600 font-semibold text-xs tracking-wider uppercase hover:text-accent"
                    >
                      {subCategoryName}
                    </Link>
                  )}
                </div>
              )}

              <h1 className="text-3xl md:text-4xl font-light text-primary mb-4 leading-tight">
                {product.name}
              </h1>

              {hasRealRating && (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex text-yellow-500">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        fill={
                          i < Math.round(avgRating) ? 'currentColor' : 'none'
                        }
                        className={
                          i < Math.round(avgRating)
                            ? 'text-yellow-500'
                            : 'text-gray-300'
                        }
                      />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-primary">
                    {avgRating.toFixed(1)}
                  </span>
                  <a
                    href="#reviews"
                    className="text-sm text-gray-500 underline cursor-pointer hover:text-primary"
                  >
                    ({reviewCount} {reviewCount === 1 ? 'Review' : 'Reviews'})
                  </a>
                </div>
              )}

              <div className="flex items-end gap-3 mb-6">
                <span className="text-4xl font-bold text-primary">
                  ৳{formatPrice(finalPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-xl text-gray-400 line-through mb-1">
                    ৳{formatPrice(regularPrice)}
                  </span>
                )}
              </div>

              <div className="mb-6">
                {isOutOfStock ? (
                  <span className="text-red-500 font-medium bg-red-50 px-3 py-1 rounded-full text-sm">
                    Currently Out of Stock
                  </span>
                ) : isLowStock ? (
                  <span className="text-orange-600 font-medium bg-orange-50 px-3 py-1 rounded-full text-sm flex items-center gap-2 w-fit">
                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                    Only {product.stock} left in stock!
                  </span>
                ) : (
                  <span className="text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full text-sm">
                    In Stock ({product.stock} available)
                  </span>
                )}
              </div>

              <div
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                className="text-gray-600 mb-6 leading-relaxed text-sm space-y-2 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-gray-200 [&_th]:bg-gray-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border [&_td]:border-gray-200 [&_td]:px-3 [&_td]:py-2"
              />

              {product.sizes?.length > 0 && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-semibold text-primary uppercase tracking-wider">
                      Select Size
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="text-xs text-accent underline flex items-center gap-1 hover:text-primary"
                    >
                      <Ruler size={14} /> Size Guide
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map(size => (
                      <button
                        type="button"
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`w-12 h-12 rounded-md border flex items-center justify-center text-sm font-medium transition-all ${
                          selectedSize === size
                            ? 'bg-primary text-white border-primary'
                            : 'bg-surface text-primary border-muted hover:border-accent'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.colors?.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
                    Select Color
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {product.colors.map(color => (
                      <button
                        type="button"
                        key={color}
                        onClick={() => handleColorChange(color)}
                        className={`px-5 py-2 rounded-md border text-sm font-medium transition-all ${
                          selectedColor === color
                            ? 'bg-primary text-white border-primary'
                            : 'bg-surface text-primary border-muted hover:border-accent'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <div className="flex items-center border border-muted rounded-md bg-surface w-fit">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-3 text-gray-500 hover:bg-muted"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-3 text-gray-500 hover:bg-muted"
                  >
                    +
                  </button>
                </div>
                <div className="flex flex-1 gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className={`flex-1 py-3 rounded-md font-semibold flex items-center justify-center gap-2 uppercase tracking-wide text-sm transition-colors ${
                      isOutOfStock
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-primary text-white hover:bg-black'
                    }`}
                  >
                    <ShoppingBag size={18} /> Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={isOutOfStock}
                    className={`flex-1 py-3 rounded-md font-semibold flex items-center justify-center gap-2 uppercase tracking-wide text-sm transition-colors ${
                      isOutOfStock
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-accent text-white hover:bg-opacity-90'
                    }`}
                  >
                    <Zap size={18} /> Buy Now
                  </button>
                  <button
                    type="button"
                    onClick={handleWishlistClick}
                    className={`w-12 border rounded-md flex items-center justify-center transition-colors ${
                      isWishlisted
                        ? 'border-red-500 text-red-500 bg-red-50'
                        : 'border-muted hover:border-accent hover:text-accent bg-surface'
                    }`}
                  >
                    <Heart
                      size={20}
                      fill={isWishlisted ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-muted pt-6">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Truck size={20} className="text-accent" />
                  <span>Free shipping over ৳3,000</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <RotateCcw size={20} className="text-accent" />
                  <span>30 days easy returns</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <ShieldCheck size={20} className="text-accent" />
                  <span>100% secure checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-muted shadow-sm mb-16 overflow-hidden">
          <div className="flex border-b border-muted overflow-x-auto bg-gray-50">
            {['details', 'shipping', 'returns'].map(tab => (
              <button
                type="button"
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-4 text-sm font-semibold uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-primary text-primary bg-surface'
                    : 'border-transparent text-gray-500 hover:text-primary'
                }`}
              >
                {tab === 'details'
                  ? 'Product Details'
                  : tab === 'shipping'
                    ? 'Shipping Info'
                    : 'Return Policy'}
              </button>
            ))}
          </div>
          <div className="p-8 text-gray-600 text-sm leading-relaxed">
            {activeTab === 'details' && (
              <div>
                <div
                  dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                  className="mb-4 space-y-2 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-gray-200 [&_th]:bg-gray-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border [&_td]:border-gray-200 [&_td]:px-3 [&_td]:py-2"
                />
                <ul className="list-disc pl-5 space-y-2 mt-4">
                  <li>Premium quality materials</li>
                  <li>Comfortable fit</li>
                  <li>Durable stitching</li>
                </ul>
              </div>
            )}
            {activeTab === 'shipping' && (
              <div>
                <p className="mb-4">Fast shipping across Bangladesh.</p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Inside Dhaka: 1-2 days (৳80)</li>
                  <li>Outside Dhaka: 3-5 days (৳150)</li>
                </ul>
              </div>
            )}
            {activeTab === 'returns' && (
              <div>
                <p className="mb-4">Hassle-free 30 days return policy.</p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Unused condition required</li>
                  <li>Original packaging must be intact</li>
                </ul>
              </div>
            )}
          </div>
        </div>

        <div
          id="reviews"
          className="bg-surface rounded-2xl border border-muted shadow-sm mb-16 p-8"
        >
          <h2 className="text-2xl font-light text-primary mb-6 border-b border-muted pb-4">
            Customer Reviews
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="border-b md:border-b-0 md:border-r border-muted pb-6 md:pb-0 md:pr-10">
              {hasRealRating && (
                <div className="text-center md:text-left mb-6">
                  <h3 className="text-5xl font-bold text-primary mb-2">
                    {avgRating.toFixed(1)}
                  </h3>
                  <div className="flex justify-center md:justify-start text-yellow-500 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={18}
                        fill={
                          i < Math.round(avgRating) ? 'currentColor' : 'none'
                        }
                        className={
                          i < Math.round(avgRating)
                            ? 'text-yellow-500'
                            : 'text-gray-300'
                        }
                      />
                    ))}
                  </div>
                  <p className="text-gray-500 text-sm">
                    Based on {reviewCount}{' '}
                    {reviewCount === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              )}

              {!user ? (
                <Link
                  href="/login"
                  className="bg-primary text-white px-6 py-3 rounded text-sm font-medium hover:bg-black transition-colors block text-center w-full"
                >
                  Login to Write a Review
                </Link>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <h4 className="font-medium text-primary">Write a Review</h4>
                  <select
                    value={rating}
                    onChange={e => setRating(Number(e.target.value))}
                    className="w-full border border-muted p-2 rounded text-sm bg-background focus:border-accent"
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Good</option>
                    <option value="2">2 - Fair</option>
                    <option value="1">1 - Poor</option>
                  </select>
                  <textarea
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    rows="3"
                    placeholder="Share your thoughts..."
                    className="w-full border border-muted p-2 rounded text-sm bg-background focus:border-accent"
                  ></textarea>

                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-accent transition-colors bg-background">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      id="review-photo"
                      onChange={e => setReviewImage(e.target.files[0])}
                    />
                    <label
                      htmlFor="review-photo"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      <ImageIcon size={24} className="text-gray-400 mb-2" />
                      <span className="text-xs text-gray-500">
                        {reviewImage
                          ? reviewImage.name
                          : 'Upload Photo (Optional)'}
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="w-full bg-accent text-white py-2 rounded font-medium hover:bg-opacity-90 transition-colors disabled:opacity-50"
                  >
                    {reviewLoading ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>

            <div className="md:col-span-2 space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {!product.reviews || product.reviews.length === 0 ? (
                <p className="text-gray-500 italic">
                  No reviews yet. Be the first to review this product!
                </p>
              ) : (
                product.reviews.map(review => (
                  <div
                    key={review._id}
                    className="border-b border-muted pb-4 last:border-0"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-primary text-sm">
                        {review.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : ''}
                      </span>
                    </div>
                    <div className="flex text-yellow-500 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          fill={i < review.rating ? 'currentColor' : 'none'}
                          className={
                            i < review.rating
                              ? 'text-yellow-500'
                              : 'text-gray-300'
                          }
                        />
                      ))}
                    </div>
                    <p className="text-gray-600 text-sm">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <RelatedProducts
          categoryId={product.category?._id}
          categoryName={categoryName}
          currentProductId={product._id}
        />
      </div>

      {/* Login Required Popup Modal */}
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
                  : 'Sign in to add items to your cart, select size & color, and place your order.'}
              </p>

              <button
                type="button"
                onClick={() => {
                  const target = authModalMode;
                  setAuthModalMode(null);
                  router.push(
                    `/login?redirect=${encodeURIComponent(currentPath)}&action=${target}`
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

      {isSizeGuideOpen && (
        <div className="fixed inset-0 z-[200] bg-black/60 flex items-center justify-center px-4 backdrop-blur-sm">
          <div className="bg-surface p-8 rounded-2xl max-w-lg w-full shadow-2xl relative">
            <button
              type="button"
              onClick={() => setIsSizeGuideOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-primary"
            >
              <span className="text-2xl">&times;</span>
            </button>
            <h3 className="text-2xl font-light text-primary mb-6 flex items-center gap-2">
              <Ruler /> Size Guide
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-600 border-collapse">
                <thead className="bg-gray-50 text-primary uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3 border-b">Size</th>
                    <th className="px-4 py-3 border-b">Chest (in)</th>
                    <th className="px-4 py-3 border-b">Length (in)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">S</td>
                    <td className="px-4 py-3">36-38</td>
                    <td className="px-4 py-3">27</td>
                  </tr>
                  <tr className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">M</td>
                    <td className="px-4 py-3">38-40</td>
                    <td className="px-4 py-3">28</td>
                  </tr>
                  <tr className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">L</td>
                    <td className="px-4 py-3">40-42</td>
                    <td className="px-4 py-3">29</td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">XL</td>
                    <td className="px-4 py-3">42-44</td>
                    <td className="px-4 py-3">30</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </main>
  );
}
