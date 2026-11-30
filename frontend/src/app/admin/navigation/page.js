'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Navigation,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  FolderKanban,
  ArrowLeft,
  Layers
} from 'lucide-react';
import { buildShopUrl } from '@/lib/catalogFilter';

export const NAV_STORAGE_KEY = 'ventora_nav_config_v1';

const DEFAULT_NAV = {
  topLinks: [
    { id: 'nav-1', label: 'Shop', href: '/shop', visible: true, subItems: [] },
    {
      id: 'nav-2',
      label: 'Collections',
      href: '/collections',
      visible: true,
      subItems: [
        {
          id: 'col-1',
          title: 'New Arrivals',
          subtitle: 'Fresh seasonal drops',
          href: '/shop?sort=newest',
          badge: 'New'
        },
        {
          id: 'col-2',
          title: 'Signature Essentials',
          subtitle: 'Everyday wardrobe staples',
          href: '/shop?tag=essentials',
          badge: 'Hot'
        },
        {
          id: 'col-3',
          title: 'Festive Edit',
          subtitle: 'Curated occasion pieces',
          href: '/shop?tag=festive',
          badge: ''
        }
      ]
    },
    {
      id: 'nav-3',
      label: 'Men',
      href: '/shop?category=Men',
      visible: true,
      subItems: []
    },
    {
      id: 'nav-4',
      label: 'Women',
      href: '/shop?category=Women',
      visible: true,
      subItems: []
    },
    {
      id: 'nav-5',
      label: 'Accessories',
      href: '/shop?category=Accessories',
      visible: true,
      subItems: []
    },
    {
      id: 'nav-6',
      label: 'Sale',
      href: '/shop?sale=true',
      visible: true,
      subItems: []
    }
  ],
  collectionItems: [
    {
      id: 'col-1',
      title: 'New Arrivals',
      subtitle: 'Fresh seasonal drops',
      href: '/shop?sort=newest',
      badge: 'New'
    },
    {
      id: 'col-2',
      title: 'Signature Essentials',
      subtitle: 'Everyday wardrobe staples',
      href: '/shop?tag=essentials',
      badge: 'Hot'
    },
    {
      id: 'col-3',
      title: 'Festive Edit',
      subtitle: 'Curated occasion pieces',
      href: '/shop?tag=festive',
      badge: ''
    }
  ]
};

const buildSubHref = (parentLabel, title, currentHref) => {
  const cleanTitle = title.trim();
  if (!cleanTitle) return currentHref || '/shop';

  const isCollections =
    parentLabel &&
    ['collections', 'shop'].includes(parentLabel.trim().toLowerCase());

  return buildShopUrl({
    category: isCollections ? '' : parentLabel,
    sub: cleanTitle
  });
};

const normalizeConfig = saved => {
  const legacyCollections = Array.isArray(saved?.collectionItems)
    ? saved.collectionItems
    : DEFAULT_NAV.collectionItems;

  const topLinks = Array.isArray(saved?.topLinks)
    ? saved.topLinks.map(link => {
        const existingSubs = Array.isArray(link.subItems) ? link.subItems : [];
        const isCollections =
          link.label?.toLowerCase() === 'collections' ||
          link.href === '/collections';

        return {
          ...link,
          visible: link.visible !== false,
          subItems:
            existingSubs.length > 0
              ? existingSubs
              : isCollections
                ? legacyCollections
                : []
        };
      })
    : DEFAULT_NAV.topLinks;

  const collectionsLink = topLinks.find(
    l => l.label?.toLowerCase() === 'collections' || l.href === '/collections'
  );

  return {
    topLinks,
    collectionItems: collectionsLink?.subItems?.length
      ? collectionsLink.subItems
      : legacyCollections
  };
};

export default function AdminNavigationPage() {
  const [navConfig, setNavConfig] = useState(DEFAULT_NAV);
  const [selectedParentId, setSelectedParentId] = useState('nav-2');
  const [newSubItem, setNewSubItem] = useState({
    title: '',
    subtitle: '',
    href: '/shop',
    badge: ''
  });
  const [newTopLink, setNewTopLink] = useState({
    label: '',
    href: '/shop'
  });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NAV_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const normalized = normalizeConfig(parsed);
        setNavConfig(normalized);
        const defaultParent =
          normalized.topLinks.find(
            l =>
              l.label?.toLowerCase() === 'collections' ||
              l.href === '/collections'
          ) || normalized.topLinks[0];
        if (defaultParent) setSelectedParentId(defaultParent.id);
      }
    } catch {
      // ignore storage error
    }
  }, []);

  const saveAll = next => {
    const collectionsLink = next.topLinks.find(
      l => l.label?.toLowerCase() === 'collections' || l.href === '/collections'
    );
    const payload = {
      ...next,
      collectionItems: collectionsLink
        ? collectionsLink.subItems || []
        : next.collectionItems || []
    };
    setNavConfig(payload);
    localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new Event('ventora-nav-updated'));
    setNotice('Navigation & sub-sections updated.');
  };

  const selectedParent =
    navConfig.topLinks.find(l => l.id === selectedParentId) ||
    navConfig.topLinks[0];

  const handleSubTitleChange = titleValue => {
    setNewSubItem(prev => ({
      ...prev,
      title: titleValue,
      href: buildSubHref(selectedParent?.label, titleValue, prev.href)
    }));
  };

  const handleParentChange = nextParentId => {
    setSelectedParentId(nextParentId);
    const nextParent = navConfig.topLinks.find(l => l.id === nextParentId);
    if (newSubItem.title.trim()) {
      setNewSubItem(prev => ({
        ...prev,
        href: buildSubHref(nextParent?.label, prev.title, prev.href)
      }));
    }
  };

  const handleAddSubItem = e => {
    e.preventDefault();
    if (!newSubItem.title.trim() || !selectedParentId) return;

    const finalHref =
      newSubItem.href.trim() ||
      buildSubHref(selectedParent?.label, newSubItem.title, '/shop');

    const created = {
      id: `sub-${Date.now()}`,
      title: newSubItem.title.trim(),
      subtitle: newSubItem.subtitle.trim(),
      href: finalHref,
      badge: newSubItem.badge.trim()
    };

    const nextTopLinks = navConfig.topLinks.map(link =>
      link.id === selectedParentId
        ? { ...link, subItems: [...(link.subItems || []), created] }
        : link
    );

    setNewSubItem({ title: '', subtitle: '', href: '/shop', badge: '' });
    saveAll({ ...navConfig, topLinks: nextTopLinks });
  };

  const handleRemoveSubItem = (parentId, subId) => {
    const nextTopLinks = navConfig.topLinks.map(link =>
      link.id === parentId
        ? {
            ...link,
            subItems: (link.subItems || []).filter(s => s.id !== subId)
          }
        : link
    );
    saveAll({ ...navConfig, topLinks: nextTopLinks });
  };

  const handleAddTopLink = e => {
    e.preventDefault();
    if (!newTopLink.label.trim()) return;
    const createdLink = {
      id: `nav-${Date.now()}`,
      label: newTopLink.label.trim(),
      href: newTopLink.href.trim() || '/shop',
      visible: true,
      subItems: []
    };
    const next = {
      ...navConfig,
      topLinks: [...navConfig.topLinks, createdLink]
    };
    setNewTopLink({ label: '', href: '/shop' });
    setSelectedParentId(createdLink.id);
    saveAll(next);
  };

  const toggleTopLink = id => {
    saveAll({
      ...navConfig,
      topLinks: navConfig.topLinks.map(l =>
        l.id === id ? { ...l, visible: !l.visible } : l
      )
    });
  };

  const removeTopLink = id => {
    const remaining = navConfig.topLinks.filter(l => l.id !== id);
    if (selectedParentId === id && remaining[0]) {
      setSelectedParentId(remaining[0].id);
    }
    saveAll({
      ...navConfig,
      topLinks: remaining
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-2xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#30251f]">
            Navigation & Hover Sub-sections Customizer
          </h1>
          <p className="text-xs sm:text-sm text-[#7c675a]">
            Add sub-sections under any top nav item—hovering a section in the
            navbar reveals its sub-items
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#e6d7c3] bg-white text-xs font-semibold text-[#30251f] hover:bg-[#faf6f0] self-start sm:self-auto"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
      </div>

      {/* Sub-sections Customizer for Any Top Nav Item */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#30251f] flex items-center gap-2">
            <FolderKanban size={18} className="text-[#a93226]" /> Hover
            Sub-sections ({selectedParent?.label || 'Section'})
          </h2>

          <div className="flex items-center gap-2">
            <label
              htmlFor="parent-nav-select"
              className="text-xs font-semibold text-[#7c675a]"
            >
              Parent Section:
            </label>
            <select
              id="parent-nav-select"
              value={selectedParent?.id || ''}
              onChange={e => handleParentChange(e.target.value)}
              className="px-3 py-2 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm font-semibold text-[#30251f]"
            >
              {navConfig.topLinks.map(link => (
                <option key={link.id} value={link.id}>
                  {link.label} ({(link.subItems || []).length} sub)
                </option>
              ))}
            </select>
          </div>
        </div>

        <form
          onSubmit={handleAddSubItem}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <input
            type="text"
            required
            value={newSubItem.title}
            onChange={e => handleSubTitleChange(e.target.value)}
            placeholder="Sub-section title (e.g. Shirts) *"
            className="px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
          />
          <input
            type="text"
            value={newSubItem.subtitle}
            onChange={e =>
              setNewSubItem({ ...newSubItem, subtitle: e.target.value })
            }
            placeholder="Short subtitle"
            className="px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
          />
          <input
            type="text"
            value={newSubItem.href}
            onChange={e =>
              setNewSubItem({ ...newSubItem, href: e.target.value })
            }
            placeholder="/shop?category=Men&sub=Shirts"
            className="px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm font-mono text-[#30251f]"
          />
          <input
            type="text"
            value={newSubItem.badge}
            onChange={e =>
              setNewSubItem({ ...newSubItem, badge: e.target.value })
            }
            placeholder="Badge (e.g. New)"
            className="px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#a93226] to-[#e34b3d] text-white text-sm font-semibold shadow-md shadow-red-500/20"
          >
            <Plus size={16} /> Add Sub-item
          </button>
        </form>

        {(selectedParent?.subItems || []).length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#faf6f0] border border-dashed border-[#decbb3] text-center text-xs text-[#7c675a]">
            No sub-sections under <strong>{selectedParent?.label}</strong> yet.
            Add one above to show a hover dropdown in the navbar.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(selectedParent?.subItems || []).map(item => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#faf6f0] border border-[#e6d7c3] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm text-[#30251f]">
                      {item.title}
                    </p>
                    {item.badge && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.subtitle && (
                    <p className="text-xs text-[#7c675a] mt-0.5">
                      {item.subtitle}
                    </p>
                  )}
                  <p className="text-[11px] font-mono text-[#8b796c] mt-1">
                    {item.href}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleRemoveSubItem(selectedParent.id, item.id)
                  }
                  className="p-1.5 text-[#a93226] hover:bg-[#fdf2f0] rounded-lg"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Navbar Links Customizer */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#30251f] flex items-center gap-2">
            <Navigation size={18} className="text-[#a93226]" /> Top Navigation
            Bar
          </h2>
          <button
            type="button"
            onClick={() => saveAll(navConfig)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#30251f] text-white text-xs font-semibold hover:bg-[#1f1713]"
          >
            <Save size={14} /> Sync Changes
          </button>
        </div>

        <form
          onSubmit={handleAddTopLink}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            required
            value={newTopLink.label}
            onChange={e =>
              setNewTopLink({ ...newTopLink, label: e.target.value })
            }
            placeholder="Nav link label (e.g. Lookbook)"
            className="flex-1 px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
          />
          <input
            type="text"
            value={newTopLink.href}
            onChange={e =>
              setNewTopLink({ ...newTopLink, href: e.target.value })
            }
            placeholder="/lookbook"
            className="flex-1 px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm font-mono text-[#30251f]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#30251f] text-white text-sm font-semibold hover:bg-[#1f1713] inline-flex items-center justify-center gap-1.5"
          >
            <Plus size={16} /> Add Link
          </button>
        </form>

        <div className="divide-y divide-[#f0e6d8]">
          {navConfig.topLinks.map(link => {
            const subCount = (link.subItems || []).length;
            return (
              <div
                key={link.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#30251f]">
                      {link.label}
                    </p>
                    {subCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#faf6f0] text-[#7c675a] border border-[#e6d7c3]">
                        <Layers size={11} /> {subCount} sub
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-[#7c675a]">
                    {link.href}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleParentChange(link.id)}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-[#faf6f0] text-[#30251f] border border-[#e6d7c3] hover:bg-[#f2e8d9]"
                  >
                    Manage Sub ({subCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTopLink(link.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      link.visible
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {link.visible ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTopLink(link.id)}
                    className="p-1.5 text-[#a93226] hover:bg-[#fdf2f0] rounded-lg"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
