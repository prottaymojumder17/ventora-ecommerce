'use client';

import { useState, useEffect, useMemo } from 'react';
import api from '@/lib/api';
import { buildShopUrl } from '@/lib/catalogFilter';
import {
  Plus,
  Pencil,
  Trash2,
  Tag,
  Layers,
  Award,
  GitBranch,
  Sparkles,
  ImagePlus,
  X
} from 'lucide-react';
import Toast from '@/components/Toast';

const SUBCATS_STORAGE_KEY = 'ventora_custom_subcategories_v1';
const BRANDS_STORAGE_KEY = 'ventora_brands_v1';
const NAV_STORAGE_KEY = 'ventora_nav_config_v1';
const MAX_FEATURED_IMAGES = 4;

const resolveNavHref = (rawHref, fallbackParams = null) => {
  const clean = String(rawHref || '').trim();
  if (clean && clean.includes('?')) return clean;
  if (
    fallbackParams &&
    (!clean ||
      clean === '/shop' ||
      clean === '/shop/' ||
      clean === '/collections' ||
      clean === '#')
  ) {
    return buildShopUrl(fallbackParams);
  }
  return clean || '/shop';
};

const syncCategoriesAndSubsToNav = (categoriesList, nextSubs) => {
  if (typeof window === 'undefined') return;
  try {
    const rawNav = localStorage.getItem(NAV_STORAGE_KEY);
    if (!rawNav) return;
    const navConfig = JSON.parse(rawNav);
    if (!Array.isArray(navConfig?.topLinks)) return;

    const categoryById = new Map(
      (categoriesList || []).map(c => [String(c._id), c])
    );

    const updatedTopLinks = navConfig.topLinks.map(link => {
      const label = String(link?.label || '').trim();
      const lowerLabel = label.toLowerCase();
      if (!lowerLabel) return link;

      const isGlobal = ['collections', 'shop', 'all', 'sale'].includes(
        lowerLabel
      );

      const matchingSubs = (nextSubs || []).filter(sub => {
        const parentCat = categoryById.get(String(sub.parentId));
        const parentName = sub.parentName || parentCat?.name || '';
        return (
          String(parentName || '')
            .trim()
            .toLowerCase() === lowerLabel
        );
      });

      const groups = Array.isArray(link.groups) ? [...link.groups] : [];
      const customGroupId = `grp-custom-sub-${link.id}`;
      const filteredGroups = groups.filter(g => g.id !== customGroupId);

      if (matchingSubs.length > 0) {
        filteredGroups.push({
          id: customGroupId,
          title: 'MORE CATEGORIES',
          items: matchingSubs.map(sub => ({
            id: sub.id,
            title: sub.name,
            subtitle: sub.note || '',
            badge: sub.note || '',
            href: buildShopUrl({
              category: isGlobal ? '' : label,
              sub: sub.name
            })
          }))
        });
      }

      const existingSubTitles = new Set(
        (link.subItems || []).map(s => String(s?.title || '').toLowerCase())
      );
      const mergedSubItems = [...(link.subItems || [])];
      matchingSubs.forEach(sub => {
        if (!existingSubTitles.has(sub.name.toLowerCase())) {
          mergedSubItems.push({
            id: sub.id,
            title: sub.name,
            subtitle: sub.note || '',
            badge: sub.note || '',
            href: buildShopUrl({
              category: isGlobal ? '' : label,
              sub: sub.name
            })
          });
        }
      });

      const currentFeatured = Array.isArray(link.featuredItems)
        ? [...link.featuredItems]
        : [];
      const matchedCat = (categoriesList || []).find(
        c =>
          String(c?.name || '')
            .trim()
            .toLowerCase() === lowerLabel
      );

      if (matchedCat?.image && currentFeatured.length === 0) {
        currentFeatured.push({
          id: `feat-cat-${matchedCat._id}`,
          title: matchedCat.name,
          imageUrl: matchedCat.image,
          href: resolveNavHref(
            link.href,
            lowerLabel === 'sale' ? { sale: true } : { category: matchedCat.name }
          )
        });
      }

      return {
        ...link,
        groups: filteredGroups,
        subItems: mergedSubItems,
        featuredItems: currentFeatured.slice(0, MAX_FEATURED_IMAGES)
      };
    });

    localStorage.setItem(
      NAV_STORAGE_KEY,
      JSON.stringify({ ...navConfig, topLinks: updatedTopLinks })
    );
    window.dispatchEvent(new Event('ventora-nav-updated'));
  } catch {
    // ignore storage sync error
  }
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: ''
  });

  // Edit category modal state
  const [editingCategory, setEditingCategory] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    image: ''
  });
  const [updating, setUpdating] = useState(false);

  const [subCategories, setSubCategories] = useState([]);
  const [subForm, setSubForm] = useState({
    parentId: '',
    name: '',
    note: ''
  });

  const [brands, setBrands] = useState([
    'Ventora Studio',
    'Ventora Essentials'
  ]);
  const [newBrand, setNewBrand] = useState('');

  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const triggerToast = msg => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      if (data.success) {
        const list = data.categories || [];
        setCategories(list);
        setSubForm(prev => ({
          ...prev,
          parentId: prev.parentId || list[0]?._id || ''
        }));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    try {
      const savedSubs = JSON.parse(
        localStorage.getItem(SUBCATS_STORAGE_KEY) || '[]'
      );
      if (Array.isArray(savedSubs)) setSubCategories(savedSubs);

      const savedBrands = JSON.parse(
        localStorage.getItem(BRANDS_STORAGE_KEY) || 'null'
      );
      if (Array.isArray(savedBrands)) setBrands(savedBrands);
    } catch {
      // ignore storage error
    }
  }, []);

  const handleCategoryLocalImage = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFormData(prev => ({ ...prev, image: String(reader.result || '') }));
      triggerToast('Category image loaded from device');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleEditLocalImage = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEditForm(prev => ({ ...prev, image: String(reader.result || '') }));
      triggerToast('Updated image loaded from device');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCreateCategory = async e => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await api.post('/categories', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      triggerToast('Category created successfully!');
      const createdCat = {
        _id: `temp-${Date.now()}`,
        name: formData.name,
        description: formData.description,
        image: formData.image
      };
      syncCategoriesAndSubsToNav(
        [...categories, createdCat],
        subCategories
      );
      setFormData({ name: '', description: '', image: '' });
      fetchCategories();
    } catch (error) {
      triggerToast(
        error.response?.data?.message || 'Failed to create category'
      );
    }
  };

  const openEditModal = cat => {
    setEditingCategory(cat);
    setEditForm({
      name: cat.name || '',
      description: cat.description || '',
      image: cat.image || ''
    });
  };

  const closeEditModal = () => {
    setEditingCategory(null);
    setEditForm({ name: '', description: '', image: '' });
  };

  const handleUpdateCategory = async e => {
    e.preventDefault();
    if (!editingCategory?._id) return;
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      await api.put(`/categories/${editingCategory._id}`, editForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const updatedList = categories.map(c =>
        c._id === editingCategory._id ? { ...c, ...editForm } : c
      );
      syncCategoriesAndSubsToNav(updatedList, subCategories);
      triggerToast('Category updated successfully!');
      closeEditModal();
      fetchCategories();
    } catch (error) {
      triggerToast(
        error.response?.data?.message || 'Failed to update category'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteCategory = async id => {
    if (!window.confirm('Delete this category?')) return;
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (editingCategory?._id === id) {
        closeEditModal();
      }
      const remainingCats = categories.filter(c => c._id !== id);
      syncCategoriesAndSubsToNav(remainingCats, subCategories);
      triggerToast('Category deleted');
      fetchCategories();
    } catch (error) {
      triggerToast(
        error.response?.data?.message || 'Could not delete category'
      );
    }
  };

  const handleAddSubCategory = e => {
    e.preventDefault();
    if (!subForm.name.trim()) return;

    const parentObj = categories.find(c => c._id === subForm.parentId);
    const nextSubs = [
      ...subCategories,
      {
        id: `sub-${Date.now()}`,
        parentId: subForm.parentId || 'general',
        parentName: parentObj?.name || 'General',
        name: subForm.name.trim(),
        note: subForm.note.trim()
      }
    ];

    setSubCategories(nextSubs);
    localStorage.setItem(SUBCATS_STORAGE_KEY, JSON.stringify(nextSubs));
    syncCategoriesAndSubsToNav(categories, nextSubs);
    setSubForm(prev => ({ ...prev, name: '', note: '' }));
    triggerToast('Sub-category added & synced to navigation!');
  };

  const handleDeleteSubCategory = subId => {
    const nextSubs = subCategories.filter(s => s.id !== subId);
    setSubCategories(nextSubs);
    localStorage.setItem(SUBCATS_STORAGE_KEY, JSON.stringify(nextSubs));
    syncCategoriesAndSubsToNav(categories, nextSubs);
    triggerToast('Sub-category removed & synced');
  };

  const handleAddBrand = e => {
    e.preventDefault();
    if (!newBrand.trim()) return;
    const next = [...brands, newBrand.trim()];
    setBrands(next);
    localStorage.setItem(BRANDS_STORAGE_KEY, JSON.stringify(next));
    setNewBrand('');
    triggerToast('Brand added');
  };

  const subsByParent = useMemo(() => {
    const map = new Map();
    subCategories.forEach(s => {
      const key = s.parentId || 'general';
      const arr = map.get(key) || [];
      arr.push(s);
      map.set(key, arr);
    });
    return map;
  }, [subCategories]);

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a93226]">
          <Sparkles size={12} /> Taxonomy & Brands
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-[#30251f]">
          Categories & Custom Sub-categories
        </h1>
        <p className="text-xs sm:text-sm text-[#7c675a]">
          Create categories with local photos, customize sub-categories, and
          manage brands
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-6">
          {/* New Main Category */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)]">
            <h2 className="text-base font-bold text-[#30251f] mb-4 flex items-center gap-2">
              <Layers size={18} className="text-[#a93226]" /> New Main Category
            </h2>
            <form onSubmit={handleCreateCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  placeholder="e.g. Men's Collection"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1">
                  Description
                </label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={e =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  placeholder="Short summary..."
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-[#30251f]">
                    Category Image (URL or Device)
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9] hover:bg-[#fbe5e1] text-[11px] font-bold">
                    <ImagePlus size={13} /> Local Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCategoryLocalImage}
                      className="hidden"
                    />
                  </label>
                </div>

                <input
                  type="text"
                  value={formData.image}
                  onChange={e =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  placeholder="https://example.com/category.jpg or uploaded image"
                />

                {formData.image && (
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#e6d7c3] bg-[#faf6f0]">
                    <img
                      src={formData.image}
                      alt="Category preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#a93226] to-[#e34b3d] text-white py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-red-500/20 hover:from-[#8f251c] hover:to-[#ca382d] transition-all"
              >
                Create Category
              </button>
            </form>
          </div>

          {/* Customize Sub-category */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)]">
            <h2 className="text-base font-bold text-[#30251f] mb-4 flex items-center gap-2">
              <GitBranch size={18} className="text-[#a93226]" /> Customize
              Sub-category
            </h2>
            <form onSubmit={handleAddSubCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1">
                  Parent Category
                </label>
                <select
                  value={subForm.parentId}
                  onChange={e =>
                    setSubForm({ ...subForm, parentId: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                >
                  <option value="">General / Unassigned</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1">
                  Sub-category Name *
                </label>
                <input
                  type="text"
                  required
                  value={subForm.name}
                  onChange={e =>
                    setSubForm({ ...subForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  placeholder="e.g. Oversized Tees, Linen Shirts"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1">
                  Custom Tag / Note (Optional)
                </label>
                <input
                  type="text"
                  value={subForm.note}
                  onChange={e =>
                    setSubForm({ ...subForm, note: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  placeholder="e.g. Trending / Winter Drop"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#30251f] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#1f1713] transition-colors"
              >
                Add Sub-category
              </button>
            </form>
          </div>

          {/* Brands */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-3">
            <h3 className="text-base font-bold text-[#30251f] flex items-center gap-2">
              <Award size={18} className="text-[#a93226]" /> Brands
            </h3>
            <form onSubmit={handleAddBrand} className="flex gap-2">
              <input
                type="text"
                value={newBrand}
                onChange={e => setNewBrand(e.target.value)}
                placeholder="Add brand..."
                className="flex-1 px-3 py-2 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#30251f] text-white text-xs font-semibold hover:bg-[#1f1713]"
              >
                <Plus size={16} />
              </button>
            </form>
            <div className="flex flex-wrap gap-2 pt-1">
              {brands.map((b, idx) => (
                <span
                  key={`${b}-${idx}`}
                  className="px-3 py-1 rounded-full bg-[#faf6f0] border border-[#e6d7c3] text-[#30251f] text-xs font-semibold"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="p-8 text-center text-[#7c675a] bg-white rounded-3xl border border-[#e6d7c3]">
              Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="p-8 text-center text-[#7c675a] bg-white rounded-3xl border border-[#e6d7c3]">
              No categories found yet. Create one on the left.
            </div>
          ) : (
            categories.map(cat => {
              const childSubs = subsByParent.get(cat._id) || [];
              return (
                <div
                  key={cat._id}
                  className="bg-white p-5 rounded-3xl border border-[#e6d7c3] shadow-[0_10px_28px_rgba(80,45,30,0.05)] space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 h-14 bg-[#faf6f0] border border-[#e6d7c3] rounded-2xl overflow-hidden shrink-0 flex items-center justify-center">
                        {cat.image ? (
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Tag size={22} className="text-[#8b796c]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-[#30251f] text-base truncate">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-[#7c675a] line-clamp-1">
                          {cat.description || 'No description'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(cat)}
                        aria-label={`Edit ${cat.name}`}
                        title="Edit category"
                        className="p-2 text-[#30251f] hover:text-[#a93226] hover:bg-[#faf6f0] rounded-xl transition-colors"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat._id)}
                        aria-label={`Delete ${cat.name}`}
                        title="Delete category"
                        className="p-2 text-[#a93226] hover:bg-[#fdf2f0] rounded-xl transition-colors"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[#f0e6d8]">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c675a] mb-2">
                      Sub-categories ({childSubs.length})
                    </p>
                    {childSubs.length === 0 ? (
                      <p className="text-xs text-[#9c897c]">
                        No custom sub-categories under {cat.name}.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {childSubs.map(sub => (
                          <span
                            key={sub.id}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#faf6f0] border border-[#decbb3] text-xs font-semibold text-[#30251f]"
                          >
                            <span>{sub.name}</span>
                            {sub.note && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#fdf2f0] text-[#a93226]">
                                {sub.note}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteSubCategory(sub.id)}
                              aria-label={`Remove ${sub.name}`}
                              className="text-[#8b796c] hover:text-[#a93226]"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Edit Category Modal */}
      {editingCategory && (
        <div
          className="fixed inset-0 z-[120] bg-[#30251f]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeEditModal}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl border border-[#e6d7c3] p-6 shadow-2xl space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#f0e6d8] pb-3">
              <h2 className="text-base font-bold text-[#30251f] flex items-center gap-2">
                <Pencil size={17} className="text-[#a93226]" /> Edit Category
              </h2>
              <button
                type="button"
                onClick={closeEditModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-[#7c675a] hover:text-[#30251f] hover:bg-[#faf6f0]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateCategory} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={e =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1">
                  Description
                </label>
                <textarea
                  rows="2"
                  value={editForm.description}
                  onChange={e =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  placeholder="Short summary..."
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-[#30251f]">
                    Category Image (URL or Device)
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9] hover:bg-[#fbe5e1] text-[11px] font-bold">
                    <ImagePlus size={13} /> Local Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditLocalImage}
                      className="hidden"
                    />
                  </label>
                </div>

                <input
                  type="text"
                  value={editForm.image}
                  onChange={e =>
                    setEditForm({ ...editForm, image: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  placeholder="https://example.com/category.jpg or uploaded image"
                />

                {editForm.image && (
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#e6d7c3] bg-[#faf6f0]">
                    <img
                      src={editForm.image}
                      alt="Updated category preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2.5 rounded-xl border border-[#decbb3] text-xs font-semibold text-[#7c675a] hover:bg-[#faf6f0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#a93226] to-[#e34b3d] text-white text-xs font-semibold shadow-md shadow-red-500/20 hover:from-[#8f251c] hover:to-[#ca382d] disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}

