'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import {
  Star,
  Search,
  Trash2,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import Toast from '@/components/Toast';

const normalizeFromProducts = (products = []) => {
  const list = [];
  products.forEach(prod => {
    const prodReviews = Array.isArray(prod?.reviews) ? prod.reviews : [];
    prodReviews.forEach(rev => {
      const reviewerUser =
        rev?.user && typeof rev.user === 'object' ? rev.user : null;

      list.push({
        _id: rev._id,
        productId: prod._id,
        productName: prod.name,
        productSlug: prod.slug,
        productImage: prod.images?.[0] || '',
        categoryName:
          typeof prod.category === 'object'
            ? prod.category?.name || ''
            : prod.category || '',
        subCategoryName: prod.subCategory || prod.subcategory || '',
        userId: reviewerUser?._id || rev.user || '',
        userName: rev.name || reviewerUser?.name || 'Customer',
        userEmail: reviewerUser?.email || '',
        rating: Number(rev.rating) || 0,
        comment: rev.comment || '',
        createdAt: rev.createdAt || null
      });
    });
  });

  list.sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );
  return list;
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [deletingId, setDeletingId] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      try {
        const { data } = await api.get('/products/admin/reviews', { headers });
        if (data?.success && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
          return;
        }
      } catch (err) {
        if (err?.response?.status !== 404) {
          throw err;
        }
      }

      // Fallback if /products/admin/reviews is not yet active on backend
      const { data: prodData } = await api.get('/products', { headers });
      if (prodData?.success && Array.isArray(prodData.products)) {
        setReviews(normalizeFromProducts(prodData.products));
      } else {
        setReviews([]);
      }
    } catch (error) {
      console.error('Failed to load admin reviews:', error);
      setToastMsg(
        error?.response?.data?.message || 'Failed to load customer reviews'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter(item => {
      const matchesRating =
        ratingFilter === 'all' || Number(item.rating) === Number(ratingFilter);
      if (!matchesRating) return false;

      if (!q) return true;
      const haystack = [
        item.productName,
        item.userName,
        item.userEmail,
        item.comment,
        item.categoryName,
        item.subCategoryName
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [reviews, searchQuery, ratingFilter]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0
        ? (
            reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / total
          ).toFixed(1)
        : '0.0';
    const fiveStarCount = reviews.filter(r => Number(r.rating) === 5).length;

    return { total, avg, fiveStarCount };
  }, [reviews]);

  const handleDeleteReview = async item => {
    if (!item?.productId || !item?._id) return;
    setDeletingId(item._id);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      await api.delete(`/products/${item.productId}/reviews/${item._id}`, {
        headers
      });
      setReviews(prev => prev.filter(r => r._id !== item._id));
      setToastMsg('Review removed successfully');
    } catch (error) {
      setToastMsg(error?.response?.data?.message || 'Failed to delete review');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#e6d7c3]">
          <p className="text-xs font-medium text-gray-500">Total Reviews</p>
          <p className="text-2xl font-bold text-[#30251f] mt-1">
            {stats.total}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e6d7c3]">
          <p className="text-xs font-medium text-gray-500">Average Rating</p>
          <p className="text-2xl font-bold text-[#30251f] mt-1 flex items-center gap-1.5">
            <Star size={20} className="text-amber-500 fill-amber-500" />
            {stats.avg}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#e6d7c3]">
          <p className="text-xs font-medium text-gray-500">5-Star Reviews</p>
          <p className="text-2xl font-bold text-[#30251f] mt-1">
            {stats.fiveStarCount}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#e6d7c3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by product, customer, email, or comment..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#a93226]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: 'all', label: 'All Ratings' },
            { value: '5', label: '5 ★' },
            { value: '4', label: '4 ★' },
            { value: '3', label: '3 ★' },
            { value: '2', label: '2 ★' },
            { value: '1', label: '1 ★' }
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRatingFilter(opt.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                ratingFilter === opt.value
                  ? 'bg-[#30251f] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-2xl border border-[#e6d7c3] overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#30251f] border-t-transparent" />
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="text-center py-16 px-4">
            <MessageSquare size={32} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm font-medium text-gray-600">
              No customer reviews found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#faf6f0] border-b border-[#e6d7c3] text-[11px] font-bold uppercase tracking-wider text-[#6b584c]">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Rating</th>
                  <th className="py-3.5 px-4">Comment</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredReviews.map(item => (
                  <tr
                    key={`${item.productId}-${item._id}`}
                    className="hover:bg-[#faf6f0]/50 align-top"
                  >
                    <td className="py-3.5 px-4 min-w-[200px]">
                      <div className="flex items-center gap-3">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-11 h-11 rounded-lg object-cover border border-gray-200 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400 shrink-0">
                            Img
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/product/${item.productSlug || item.productId}`}
                            target="_blank"
                            className="font-semibold text-[#30251f] hover:text-[#a93226] inline-flex items-center gap-1 line-clamp-1"
                          >
                            <span>{item.productName}</span>
                            <ExternalLink size={12} className="shrink-0" />
                          </Link>
                          {(item.categoryName || item.subCategoryName) && (
                            <p className="text-xs text-gray-500 truncate">
                              {[item.categoryName, item.subCategoryName]
                                .filter(Boolean)
                                .join(' / ')}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 min-w-[160px]">
                      <p className="font-semibold text-[#30251f]">
                        {item.userName}
                      </p>
                      {item.userEmail && (
                        <p className="text-xs text-gray-500">
                          {item.userEmail}
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        <Star
                          size={12}
                          className="text-amber-500 fill-amber-500"
                        />
                        {Number(item.rating || 0).toFixed(1)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 max-w-md">
                      <p className="text-gray-700 text-xs sm:text-sm leading-relaxed">
                        {item.comment || (
                          <span className="italic text-gray-400">
                            No written comment
                          </span>
                        )}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-gray-500 whitespace-nowrap">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(item)}
                        disabled={deletingId === item._id}
                        title="Delete review"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors disabled:opacity-50"
                      >
                        <Trash2 size={13} />
                        <span>
                          {deletingId === item._id ? 'Deleting...' : 'Delete'}
                        </span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg('')} />}
    </div>
  );
}
