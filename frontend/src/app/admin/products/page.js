'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { formatPrice } from '@/lib/formatPrice';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Star,
  Upload,
  Filter,
  ArrowUpDown
} from 'lucide-react';
import Toast from '@/components/Toast';

const getCategoryLabel = product => {
  const cat = product?.category;
  if (!cat) return 'Uncategorized';
  if (typeof cat === 'string') return cat;
  return cat.name || cat.title || 'Uncategorized';
};

const getSubCategoryLabel = product => {
  const raw = product?.subCategory || product?.subcategory || '';
  if (!raw) return '';
  if (typeof raw === 'string') return raw;
  return raw.name || raw.title || '';
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [subFilter, setSubFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'in' | 'low' | 'out'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'price_asc' | 'price_desc' | 'stock_asc'
  const [featuredIds, setFeaturedIds] = useState({});
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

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

  useEffect(() => {
    fetchProducts();
    try {
      const saved = JSON.parse(
        localStorage.getItem('ventora_featured_products') || '{}'
      );
      setFeaturedIds(saved);
    } catch {
      // ignore storage error
    }
  }, []);

  const toggleFeatured = id => {
    const next = { ...featuredIds, [id]: !featuredIds[id] };
    setFeaturedIds(next);
    try {
      localStorage.setItem('ventora_featured_products', JSON.stringify(next));
    } catch {
      // ignore storage error
    }
    setToastMsg(
      next[id] ? 'Marked as Featured product' : 'Removed from Featured'
    );
    setShowToast(true);
  };

  const handleDelete = async id => {
    if (!window.confirm('Are you sure you want to delete this product?'))
      return;

    try {
      const token = localStorage.getItem('token');
      await api.delete(`/products/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setToastMsg('Product deleted successfully');
      setShowToast(true);
      fetchProducts();
    } catch (error) {
      setToastMsg(error.response?.data?.message || 'Failed to delete product');
      setShowToast(true);
    }
  };

  const handleBulkCsv = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setToastMsg(`CSV "${file.name}" ready for bulk import preview.`);
    setShowToast(true);
    e.target.value = '';
  };

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach(p => {
      const catName = getCategoryLabel(p);
      if (catName && catName !== 'Uncategorized') set.add(catName);
    });
    return Array.from(set);
  }, [products]);

  const subCategories = useMemo(() => {
    const set = new Set();
    products.forEach(p => {
      const subName = getSubCategoryLabel(p);
      if (subName) set.add(subName);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter(p => {
        const catName = getCategoryLabel(p);
        const subName = getSubCategoryLabel(p);

        const matchesSearch =
          (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          catName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          subName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (p.sku || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
          categoryFilter === 'all' || catName === categoryFilter;

        const matchesSub =
          subFilter === 'all' ||
          subName.toLowerCase() === subFilter.toLowerCase();

        const stock = Number(p.stock) || 0;
        const matchesStock =
          stockFilter === 'all' ||
          (stockFilter === 'in' && stock > 10) ||
          (stockFilter === 'low' && stock > 0 && stock <= 10) ||
          (stockFilter === 'out' && stock === 0);

        return matchesSearch && matchesCategory && matchesSub && matchesStock;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return (a.price || 0) - (b.price || 0);
        if (sortBy === 'price_desc') return (b.price || 0) - (a.price || 0);
        if (sortBy === 'stock_asc') return (a.stock || 0) - (b.stock || 0);
        return 0;
      });
  }, [products, searchTerm, categoryFilter, subFilter, stockFilter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Product Catalog
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Manage products, sections, sub-sections, pricing, SKU & featured
            status
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="cursor-pointer bg-white border border-gray-300 text-gray-700 px-3.5 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 text-xs sm:text-sm">
            <Upload size={16} /> Bulk CSV
            <input
              type="file"
              accept=".csv"
              onChange={handleBulkCsv}
              className="hidden"
            />
          </label>

          <Link
            href="/admin/products/add"
            className="bg-gray-900 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-black transition-colors flex items-center gap-2 text-xs sm:text-sm"
          >
            <Plus size={17} /> Add Product
          </Link>
        </div>
      </div>

      {/* Search, Filter & Sort Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200/70">
          <Search size={18} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search name, category, sub, or SKU..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-sm text-gray-800 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2 flex items-center gap-1.5">
          <Filter
            size={15}
            className="text-gray-400 shrink-0 hidden sm:block"
          />
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={subFilter}
            onChange={e => setSubFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white"
          >
            <option value="all">All Sub-sections</option>
            {subCategories.map(sub => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={stockFilter}
            onChange={e => setStockFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white"
          >
            <option value="all">All Stock</option>
            <option value="in">In Stock (&gt;10)</option>
            <option value="low">Low Stock (1–10)</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>

        <div className="md:col-span-2 flex items-center gap-1.5">
          <ArrowUpDown
            size={15}
            className="text-gray-400 shrink-0 hidden sm:block"
          />
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low–High</option>
            <option value="price_desc">Price: High–Low</option>
            <option value="stock_asc">Stock: Low–High</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">Category / Sub-Section</th>
                <th className="p-4 font-semibold">Price</th>
                <th className="p-4 font-semibold">Stock</th>
                <th className="p-4 font-semibold text-center">Featured</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    Loading products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => {
                  const isFeatured =
                    featuredIds[product._id] !== undefined
                      ? Boolean(featuredIds[product._id])
                      : Boolean(product.isFeatured);
                  const catName = getCategoryLabel(product);
                  const subName = getSubCategoryLabel(product);

                  return (
                    <tr
                      key={product._id}
                      className="hover:bg-gray-50/80 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200/60">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 line-clamp-1">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-500 font-mono">
                              SKU:{' '}
                              {product.sku ||
                                product._id.slice(-6).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 text-gray-600">
                        <div className="font-medium text-gray-800">
                          {catName}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          {subName && (
                            <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#faf6f0] text-[#30251f] border border-[#e6d7c3]">
                              {subName}
                            </span>
                          )}
                          {product.exclusiveToShop && (
                            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">
                              All Shop Only
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4 font-semibold text-gray-900">
                        {product.discountPrice > 0 ? (
                          <div>
                            <span className="text-red-600">
                              ৳{formatPrice(product.discountPrice)}
                            </span>
                            <span className="block text-xs text-gray-400 line-through">
                              ৳{formatPrice(product.price)}
                            </span>
                          </div>
                        ) : (
                          <span>৳{formatPrice(product.price)}</span>
                        )}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            product.stock > 10
                              ? 'bg-emerald-50 text-emerald-700'
                              : product.stock > 0
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {product.stock} in stock
                        </span>
                      </td>

                      <td className="p-4 text-center">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(product._id)}
                          title="Toggle Featured"
                          className={`p-2 rounded-lg transition-colors ${
                            isFeatured
                              ? 'text-amber-500 bg-amber-50'
                              : 'text-gray-300 hover:text-gray-500'
                          }`}
                        >
                          <Star
                            size={17}
                            fill={isFeatured ? 'currentColor' : 'none'}
                          />
                        </button>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/products/edit/${product._id}`}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit size={16} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(product._id)}
                            className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}
