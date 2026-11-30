'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  ImagePlus,
  Sparkles,
  PackageX,
  X
} from 'lucide-react';
import Toast from '@/components/Toast';

const MAX_IMAGES = 8;
const NAV_STORAGE_KEY = 'ventora_nav_config_v1';

const DEFAULT_SUB_SECTIONS = [
  'Shirts',
  'T-Shirts',
  'Sweatshirts',
  'Hoodies',
  'Sweaters',
  'Jackets',
  'Pants',
  'Panjabi'
];

const compressImageFile = (file, maxWidth = 900, quality = 0.72) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = event => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(event.target?.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [subSuggestions, setSubSuggestions] = useState(DEFAULT_SUB_SECTIONS);
  const [fetching, setFetching] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    wholesalePrice: '',
    category: '',
    subCategory: '',
    exclusiveToShop: false,
    brand: 'Ventora',
    sku: '',
    stock: '',
    status: 'active',
    isFeatured: false,
    tags: '',
    seoTitle: '',
    seoSlug: '',
    seoDescription: '',
    images: [''],
    sizes: '',
    colors: ''
  });

  useEffect(() => {
    try {
      const rawNav = localStorage.getItem(NAV_STORAGE_KEY);
      if (rawNav) {
        const parsed = JSON.parse(rawNav);
        const foundSubs = [];
        (parsed?.topLinks || []).forEach(link => {
          (link?.subItems || []).forEach(sub => {
            if (sub?.title && !foundSubs.includes(sub.title)) {
              foundSubs.push(sub.title);
            }
          });
        });
        if (foundSubs.length > 0) {
          setSubSuggestions(foundSubs);
        }
      }
    } catch {
      // ignore storage read error
    }
  }, []);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get(`/products/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          })
        ]);

        if (catRes.data?.success) {
          setCategories(catRes.data.categories || []);
        }

        if (prodRes.data?.success && prodRes.data.product) {
          const p = prodRes.data.product;
          const rawSub = p.subCategory || p.subcategory || '';
          const subVal =
            typeof rawSub === 'object' ? rawSub?.name || '' : String(rawSub);

          setNotFound(false);
          setFormData({
            name: p.name || '',
            description: p.description || '',
            price: p.price ?? '',
            discountPrice: p.discountPrice ?? '',
            wholesalePrice: p.wholesalePrice ?? '',
            category:
              typeof p.category === 'object'
                ? p.category?._id || ''
                : p.category || '',
            subCategory: subVal,
            exclusiveToShop: Boolean(p.exclusiveToShop),
            brand: p.brand || 'Ventora',
            sku: p.sku || '',
            stock: p.stock ?? '',
            status: p.status || (p.isActive === false ? 'inactive' : 'active'),
            isFeatured: Boolean(p.isFeatured),
            tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
            seoTitle: p.seoTitle || '',
            seoSlug: p.seoSlug || '',
            seoDescription: p.seoDescription || '',
            images:
              Array.isArray(p.images) && p.images.length > 0 ? p.images : [''],
            sizes: Array.isArray(p.sizes) ? p.sizes.join(', ') : '',
            colors: Array.isArray(p.colors) ? p.colors.join(', ') : ''
          });
        } else {
          setNotFound(true);
        }
      } catch (error) {
        const status = error.response?.status;
        if (status === 404 || error.response?.data?.name === 'CastError') {
          setNotFound(true);
        }
        setToastMsg(
          status === 404
            ? 'Product not found in database (404)'
            : error.response?.data?.message || 'Failed to load product details'
        );
        setToastType('error');
        setShowToast(true);
      } finally {
        setFetching(false);
      }
    };

    if (id) loadInitialData();
  }, [id]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageUrlChange = (index, value) => {
    const nextImages = [...formData.images];
    nextImages[index] = value;
    setFormData(prev => ({ ...prev, images: nextImages }));
  };

  const addImageSlot = () => {
    setFormData(prev => {
      if (prev.images.length >= MAX_IMAGES) return prev;
      return { ...prev, images: [...prev.images, ''] };
    });
  };

  const removeImageSlot = index => {
    setFormData(prev => {
      if (prev.images.length <= 1) return { ...prev, images: [''] };
      return {
        ...prev,
        images: prev.images.filter((_, idx) => idx !== index)
      };
    });
  };

  const handleLocalFilesUpload = async e => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      const existingNonEmpty = formData.images.filter(img => img.trim() !== '');
      const remainingSlots = MAX_IMAGES - existingNonEmpty.length;

      if (remainingSlots <= 0) {
        setToastMsg(`Maximum ${MAX_IMAGES} images allowed per product`);
        setToastType('error');
        setShowToast(true);
        return;
      }

      const selectedFiles = files.slice(0, remainingSlots);
      const compressedUrls = await Promise.all(
        selectedFiles.map(file => compressImageFile(file))
      );
      const cleanUrls = compressedUrls.filter(Boolean);
      const merged = [...existingNonEmpty, ...cleanUrls];

      setFormData(prev => ({
        ...prev,
        images: merged.length > 0 ? merged : ['']
      }));

      setToastMsg(
        files.length > remainingSlots
          ? `Added ${cleanUrls.length} image(s) (limit ${MAX_IMAGES})`
          : `${cleanUrls.length} local image(s) added`
      );
      setToastType('success');
      setShowToast(true);
    } catch {
      setToastMsg('Failed to process selected image(s)');
      setToastType('error');
      setShowToast(true);
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const cleanSubCategory = formData.subCategory.trim();

      const payload = {
        ...formData,
        subCategory: cleanSubCategory,
        exclusiveToShop: Boolean(formData.exclusiveToShop),
        price: Number(formData.price),
        discountPrice: Number(formData.discountPrice) || 0,
        wholesalePrice: Number(formData.wholesalePrice) || 0,
        stock: Number(formData.stock),
        images: formData.images.filter(img => img.trim() !== ''),
        sizes: formData.sizes
          .split(',')
          .map(s => s.trim())
          .filter(Boolean),
        colors: formData.colors
          .split(',')
          .map(c => c.trim())
          .filter(Boolean),
        tags: formData.tags
          .split(',')
          .map(t => t.trim())
          .filter(Boolean)
      };

      await api.put(`/products/${id}`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      try {
        const savedFeatured = JSON.parse(
          localStorage.getItem('ventora_featured_products') || '{}'
        );
        savedFeatured[id] = Boolean(formData.isFeatured);
        localStorage.setItem(
          'ventora_featured_products',
          JSON.stringify(savedFeatured)
        );
      } catch {
        // ignore storage error
      }

      setToastMsg('Product updated successfully!');
      setToastType('success');
      setShowToast(true);

      setTimeout(() => router.push('/admin/products'), 1100);
    } catch (error) {
      setToastMsg(error.response?.data?.message || 'Failed to update product');
      setToastType('error');
      setShowToast(true);
    } finally {
      setSaving(false);
    }
  };

  if (fetching) {
    return (
      <div className="max-w-5xl mx-auto p-10 text-center bg-white rounded-3xl border border-[#e6d7c3] text-[#7c675a]">
        Loading product editor...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="max-w-xl mx-auto p-8 sm:p-10 text-center bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#fdf2f0] text-[#a93226] flex items-center justify-center border border-[#f3cfc9]">
          <PackageX size={28} />
        </div>
        <h2 className="text-xl font-bold text-[#30251f]">
          Product Not Found (404)
        </h2>
        <p className="text-sm text-[#7c675a]">
          No product exists in MongoDB with ID{' '}
          <span className="font-mono text-xs text-[#30251f]">{id}</span>.
        </p>
        <div className="pt-2">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#30251f] text-white text-sm font-semibold hover:bg-[#1f1713]"
          >
            <ArrowLeft size={16} /> Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const activeImages = formData.images.filter(img => img.trim() !== '');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/products"
          className="p-2.5 bg-white rounded-xl border border-[#e6d7c3] hover:bg-[#faf6f0] text-[#30251f]"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a93226]">
            <Sparkles size={12} /> Catalog Editor
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#30251f]">
            Edit Product
          </h1>
          <p className="text-xs sm:text-sm text-[#7c675a] font-mono">
            ID: {id}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] p-5 sm:p-8 space-y-8"
      >
        {/* Basic Info */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2">
            Basic Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                SKU Code
              </label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm font-mono uppercase text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
              Description *
            </label>
            <textarea
              name="description"
              required
              rows="4"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Category *
              </label>
              <select
                name="category"
                required
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Sub-Section
              </label>
              <input
                type="text"
                name="subCategory"
                list="edit-product-sub-suggestions"
                value={formData.subCategory}
                onChange={handleChange}
                placeholder="e.g., Shirts"
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
              <datalist id="edit-product-sub-suggestions">
                {subSuggestions.map(sub => (
                  <option key={sub} value={sub} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Brand
              </label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Stock Quantity *
              </label>
              <input
                type="number"
                name="stock"
                required
                min="0"
                value={formData.stock}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#30251f] cursor-pointer">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
                className="rounded border-[#decbb3] text-[#a93226] focus:ring-[#a93226]"
              />
              Mark as Featured Product
            </label>

            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#30251f] cursor-pointer">
              <input
                type="checkbox"
                name="exclusiveToShop"
                checked={formData.exclusiveToShop}
                onChange={handleChange}
                className="rounded border-[#decbb3] text-[#a93226] focus:ring-[#a93226]"
              />
              Show only in All Shop (/shop) — hide from section & sub-section
              filters
            </label>
          </div>
        </div>

        {/* Pricing */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2">
            Pricing
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Regular Price (৳) *
              </label>
              <input
                type="number"
                name="price"
                required
                min="0"
                value={formData.price}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Sale Price (৳)
              </label>
              <input
                type="number"
                name="discountPrice"
                min="0"
                value={formData.discountPrice}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Wholesale Price (৳)
              </label>
              <input
                type="number"
                name="wholesalePrice"
                min="0"
                value={formData.wholesalePrice}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Multiple Local Images */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e6d8] pb-2">
            <div>
              <h2 className="text-base font-bold text-[#30251f]">
                Product Images ({activeImages.length}/{MAX_IMAGES})
              </h2>
              <p className="text-xs text-[#7c675a]">
                Select multiple files from your device or paste image URLs
              </p>
            </div>

            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9] hover:bg-[#fbe5e1] text-xs font-bold transition-colors">
              <ImagePlus size={15} />
              Upload Multiple Images
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleLocalFilesUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-2.5">
            {formData.images.map((img, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={img}
                  onChange={e => handleImageUrlChange(index, e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  placeholder="https://example.com/image.jpg or uploaded image"
                />
                <button
                  type="button"
                  onClick={() => removeImageSlot(index)}
                  title="Remove image"
                  className="p-2.5 text-[#a93226] hover:bg-[#fdf2f0] rounded-xl border border-[#e6d7c3]"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {formData.images.length < MAX_IMAGES && (
            <button
              type="button"
              onClick={addImageSlot}
              className="text-xs sm:text-sm text-[#30251f] font-semibold inline-flex items-center gap-1.5 hover:text-[#a93226]"
            >
              <Plus size={16} /> Add Another Image Slot
            </button>
          )}

          {activeImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2">
              {formData.images.map((src, idx) =>
                src.trim() ? (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-2xl overflow-hidden border border-[#e6d7c3] bg-[#faf6f0] group"
                  >
                    <img
                      src={src}
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImageSlot(idx)}
                      title="Remove image"
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#30251f]/80 text-white flex items-center justify-center hover:bg-[#a93226]"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ) : null
              )}
            </div>
          )}
        </div>

        {/* Variants & Tags */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2">
            Variants & Tags
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Sizes (Comma separated)
              </label>
              <input
                type="text"
                name="sizes"
                value={formData.sizes}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Colors (Comma separated)
              </label>
              <input
                type="text"
                name="colors"
                value={formData.colors}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Tags (Comma separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>
          </div>
        </div>

        {/* SEO Meta */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2">
            SEO Meta
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Meta Title
              </label>
              <input
                type="text"
                name="seoTitle"
                value={formData.seoTitle}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                name="seoSlug"
                value={formData.seoSlug}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm font-mono text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Meta Description
              </label>
              <textarea
                rows="2"
                name="seoDescription"
                value={formData.seoDescription}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Save */}
        <div className="pt-4 border-t border-[#f0e6d8] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-linear-to-r from-[#a93226] to-[#e34b3d] text-white px-7 py-3 rounded-xl font-semibold shadow-lg shadow-red-500/20 hover:from-[#8f251c] hover:to-[#ca382d] transition-all disabled:opacity-50 inline-flex items-center gap-2 text-sm"
          >
            <Save size={17} /> {saving ? 'Updating...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {showToast && (
        <Toast
          message={toastMsg}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
