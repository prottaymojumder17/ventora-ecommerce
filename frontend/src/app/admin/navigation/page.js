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
  Layers,
  Pencil,
  Check,
  X
} from 'lucide-react';
import { buildShopUrl } from '@/lib/catalogFilter';

export const NAV_STORAGE_KEY = 'ventora_nav_config_v1';

const DEFAULT_NAV = {
  topLinks: [
    {
      id: 'nav-1',
      label: 'Shop',
      href: '/shop',
      visible: true,
      groups: [],
      subItems: []
    },
    {
      id: 'nav-2',
      label: 'Collections',
      href: '/collections',
      visible: true,
      groups: [
        {
          id: 'col-grp-1',
          title: 'FEATURED COLLECTIONS',
          items: [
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
        }
      ],
      subItems: []
    },
    {
      id: 'nav-3',
      label: 'Men',
      href: '/shop?category=Men',
      visible: true,
      groups: [
        {
          id: 'grp-men-1',
          title: 'TOPWEAR',
          items: [
            {
              id: 'itm-1',
              title: 'Half Sleeve T-shirt',
              subtitle: '',
              badge: '',
              href: buildShopUrl({
                category: 'Men',
                sub: 'Half Sleeve T-shirt'
              })
            },
            {
              id: 'itm-2',
              title: 'Full Sleeve T-shirt',
              subtitle: '',
              badge: '',
              href: buildShopUrl({
                category: 'Men',
                sub: 'Full Sleeve T-shirt'
              })
            },
            {
              id: 'itm-3',
              title: 'Polo T-shirt',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Polo T-shirt' })
            },
            {
              id: 'itm-4',
              title: 'Shirt',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Shirt' })
            },
            {
              id: 'itm-5',
              title: 'Panjabi',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Panjabi' })
            },
            {
              id: 'itm-6',
              title: 'Hoodie',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Hoodie' })
            },
            {
              id: 'itm-7',
              title: 'Jacket',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Jacket' })
            },
            {
              id: 'itm-8',
              title: 'Sweatshirt',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Sweatshirt' })
            }
          ]
        },
        {
          id: 'grp-men-2',
          title: 'BOTTOMWEAR',
          items: [
            {
              id: 'itm-9',
              title: 'Comfy Trouser',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Comfy Trouser' })
            },
            {
              id: 'itm-10',
              title: 'Sports Trouser',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Sports Trouser' })
            },
            {
              id: 'itm-11',
              title: 'Jeans',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Jeans' })
            },
            {
              id: 'itm-12',
              title: 'Joggers',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Joggers' })
            },
            {
              id: 'itm-13',
              title: 'Cargo Pants',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Cargo Pants' })
            },
            {
              id: 'itm-14',
              title: 'Chino Pants',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Chino Pants' })
            },
            {
              id: 'itm-15',
              title: 'Shorts',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Shorts' })
            },
            {
              id: 'itm-16',
              title: 'Pajama',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Pajama' })
            }
          ]
        },
        {
          id: 'grp-men-3',
          title: 'ACCESSORIES',
          items: [
            {
              id: 'itm-17',
              title: 'Face Mask',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Face Mask' })
            },
            {
              id: 'itm-18',
              title: 'Underwear',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Underwear' })
            },
            {
              id: 'itm-19',
              title: 'Socks',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Socks' })
            },
            {
              id: 'itm-20',
              title: 'Wallet',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Wallet' })
            },
            {
              id: 'itm-21',
              title: 'Belt',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Belt' })
            },
            {
              id: 'itm-22',
              title: 'Cap',
              subtitle: '',
              badge: '',
              href: buildShopUrl({ category: 'Men', sub: 'Cap' })
            }
          ]
        }
      ],
      subItems: []
    },
    {
      id: 'nav-4',
      label: 'Women',
      href: '/shop?category=Women',
      visible: true,
      groups: [],
      subItems: []
    },
    {
      id: 'nav-5',
      label: 'Accessories',
      href: '/shop?category=Accessories',
      visible: true,
      groups: [],
      subItems: []
    },
    {
      id: 'nav-6',
      label: 'Sale',
      href: '/shop?sale=true',
      visible: true,
      groups: [],
      subItems: []
    }
  ],
  collectionItems: []
};

const buildItemHref = (parentLabel, title, currentHref) => {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) return currentHref || '/shop';

  const isGlobal =
    parentLabel &&
    ['collections', 'shop', 'sale'].includes(parentLabel.trim().toLowerCase());

  return buildShopUrl({
    category: isGlobal ? '' : parentLabel,
    sub: cleanTitle
  });
};

const normalizeConfig = saved => {
  const legacyCollections = Array.isArray(saved?.collectionItems)
    ? saved.collectionItems
    : [];

  const topLinks = Array.isArray(saved?.topLinks)
    ? saved.topLinks.map((link, idx) => {
        const label = String(link?.label || '').trim();
        const isCollections =
          label.toLowerCase() === 'collections' ||
          link?.href === '/collections';

        let groups = Array.isArray(link?.groups) ? link.groups : [];
        const existingSubs = Array.isArray(link?.subItems) ? link.subItems : [];

        if (groups.length === 0) {
          const sourceSubs =
            existingSubs.length > 0
              ? existingSubs
              : isCollections
                ? legacyCollections
                : [];
          if (sourceSubs.length > 0) {
            groups = [
              {
                id: `grp-${idx + 1}-default`,
                title: isCollections ? 'COLLECTIONS' : 'CATEGORIES',
                items: sourceSubs.map((s, sIdx) => ({
                  id: s?.id || `itm-${idx + 1}-${sIdx + 1}`,
                  title: s?.title || '',
                  subtitle: s?.subtitle || '',
                  badge: s?.badge || '',
                  href: s?.href || buildItemHref(label, s?.title || '', '/shop')
                }))
              }
            ];
          }
        }

        const normalizedGroups = groups.map((g, gIdx) => ({
          id: g?.id || `grp-${idx + 1}-${gIdx + 1}`,
          title: String(g?.title || g?.name || '').trim(),
          items: Array.isArray(g?.items)
            ? g.items.map((it, iIdx) => ({
                id: it?.id || `itm-${idx + 1}-${gIdx + 1}-${iIdx + 1}`,
                title: String(it?.title || it?.label || '').trim(),
                subtitle: String(it?.subtitle || '').trim(),
                badge: String(it?.badge || '').trim(),
                href:
                  String(it?.href || '').trim() ||
                  buildItemHref(label, it?.title || '', '/shop')
              }))
            : []
        }));

        return {
          ...link,
          id: link?.id || `nav-${idx + 1}`,
          label,
          visible: link?.visible !== false,
          groups: normalizedGroups,
          subItems: existingSubs
        };
      })
    : DEFAULT_NAV.topLinks;

  const collectionsLink = topLinks.find(
    l => l.label?.toLowerCase() === 'collections' || l.href === '/collections'
  );

  const flattenedCollections =
    collectionsLink?.groups?.flatMap(g => g.items || []) || legacyCollections;

  return {
    topLinks,
    collectionItems: flattenedCollections
  };
};

export default function AdminNavigationPage() {
  const [navConfig, setNavConfig] = useState(DEFAULT_NAV);
  const [selectedParentId, setSelectedParentId] = useState('nav-3');

  // New Sub-section (Group) input
  const [newGroupTitle, setNewGroupTitle] = useState('');

  // Editing a group title
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [editingGroupTitle, setEditingGroupTitle] = useState('');

  // New Item per group state: { [groupId]: { title, subtitle, href, badge } }
  const [groupItemDrafts, setGroupItemDrafts] = useState({});

  // New Top Link input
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
        const menOrDefault =
          normalized.topLinks.find(l => l.label?.toLowerCase() === 'men') ||
          normalized.topLinks[0];
        if (menOrDefault) setSelectedParentId(menOrDefault.id);
      }
    } catch {
      // ignore storage error
    }
  }, []);

  const saveAll = next => {
    const collectionsLink = next.topLinks.find(
      l => l.label?.toLowerCase() === 'collections' || l.href === '/collections'
    );
    const flattenedCollections =
      collectionsLink?.groups?.flatMap(g => g.items || []) || [];

    const payload = {
      ...next,
      collectionItems: flattenedCollections
    };
    setNavConfig(payload);
    localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new Event('ventora-nav-updated'));
    setNotice('Navigation, sub-sections & items updated live.');
  };

  const selectedParent =
    navConfig.topLinks.find(l => l.id === selectedParentId) ||
    navConfig.topLinks[0];

  const handleParentChange = nextParentId => {
    setSelectedParentId(nextParentId);
    setEditingGroupId(null);
  };

  const handleAddGroup = e => {
    e.preventDefault();
    const cleanTitle = newGroupTitle.trim();
    if (!cleanTitle || !selectedParentId) return;

    const createdGroup = {
      id: `grp-${Date.now()}`,
      title: cleanTitle.toUpperCase(),
      items: []
    };

    const nextTopLinks = navConfig.topLinks.map(link =>
      link.id === selectedParentId
        ? { ...link, groups: [...(link.groups || []), createdGroup] }
        : link
    );

    setNewGroupTitle('');
    saveAll({ ...navConfig, topLinks: nextTopLinks });
  };

  const startEditGroup = group => {
    setEditingGroupId(group.id);
    setEditingGroupTitle(group.title || '');
  };

  const saveEditGroup = groupId => {
    const cleanTitle = editingGroupTitle.trim();
    if (!cleanTitle) return;

    const nextTopLinks = navConfig.topLinks.map(link => {
      if (link.id !== selectedParentId) return link;
      return {
        ...link,
        groups: (link.groups || []).map(g =>
          g.id === groupId ? { ...g, title: cleanTitle.toUpperCase() } : g
        )
      };
    });

    setEditingGroupId(null);
    setEditingGroupTitle('');
    saveAll({ ...navConfig, topLinks: nextTopLinks });
  };

  const handleRemoveGroup = groupId => {
    const nextTopLinks = navConfig.topLinks.map(link => {
      if (link.id !== selectedParentId) return link;
      return {
        ...link,
        groups: (link.groups || []).filter(g => g.id !== groupId)
      };
    });
    saveAll({ ...navConfig, topLinks: nextTopLinks });
  };

  const getDraft = groupId =>
    groupItemDrafts[groupId] || {
      title: '',
      subtitle: '',
      href: '',
      badge: ''
    };

  const handleDraftTitleChange = (groupId, titleValue) => {
    setGroupItemDrafts(prev => {
      const current = prev[groupId] || {
        title: '',
        subtitle: '',
        href: '',
        badge: ''
      };
      return {
        ...prev,
        [groupId]: {
          ...current,
          title: titleValue,
          href: buildItemHref(selectedParent?.label, titleValue, current.href)
        }
      };
    });
  };

  const handleDraftFieldChange = (groupId, field, value) => {
    setGroupItemDrafts(prev => {
      const current = prev[groupId] || {
        title: '',
        subtitle: '',
        href: '',
        badge: ''
      };
      return {
        ...prev,
        [groupId]: {
          ...current,
          [field]: value
        }
      };
    });
  };

  const handleAddItemToGroup = (e, groupId) => {
    e.preventDefault();
    const draft = getDraft(groupId);
    const cleanTitle = draft.title.trim();
    if (!cleanTitle || !selectedParentId) return;

    const finalHref =
      draft.href.trim() ||
      buildItemHref(selectedParent?.label, cleanTitle, '/shop');

    const newItem = {
      id: `itm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      subtitle: draft.subtitle.trim(),
      badge: draft.badge.trim(),
      href: finalHref
    };

    const nextTopLinks = navConfig.topLinks.map(link => {
      if (link.id !== selectedParentId) return link;
      return {
        ...link,
        groups: (link.groups || []).map(g =>
          g.id === groupId ? { ...g, items: [...(g.items || []), newItem] } : g
        )
      };
    });

    setGroupItemDrafts(prev => ({
      ...prev,
      [groupId]: { title: '', subtitle: '', href: '', badge: '' }
    }));

    saveAll({ ...navConfig, topLinks: nextTopLinks });
  };

  const handleRemoveItemFromGroup = (groupId, itemId) => {
    const nextTopLinks = navConfig.topLinks.map(link => {
      if (link.id !== selectedParentId) return link;
      return {
        ...link,
        groups: (link.groups || []).map(g =>
          g.id === groupId
            ? { ...g, items: (g.items || []).filter(i => i.id !== itemId) }
            : g
        )
      };
    });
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
      groups: [],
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

  const selectedGroups = Array.isArray(selectedParent?.groups)
    ? selectedParent.groups
    : [];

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
            Mega Menu, Sub-sections & Items Customizer
          </h1>
          <p className="text-xs sm:text-sm text-[#7c675a]">
            Create sub-section columns (like TOPWEAR, BOTTOMWEAR, ACCESSORIES)
            and add items inside each sub-section
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#e6d7c3] bg-white text-xs font-semibold text-[#30251f] hover:bg-[#faf6f0] self-start sm:self-auto"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
      </div>

      {/* Mega Menu Sub-sections & Items Customizer */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f0e6d8] pb-4">
          <h2 className="text-base font-bold text-[#30251f] flex items-center gap-2">
            <FolderKanban size={18} className="text-[#a93226]" /> Mega Menu for:{' '}
            <span className="text-[#a93226]">
              {selectedParent?.label || 'Section'}
            </span>
          </h2>

          <div className="flex items-center gap-2">
            <label
              htmlFor="parent-nav-select"
              className="text-xs font-semibold text-[#7c675a]"
            >
              Top Section:
            </label>
            <select
              id="parent-nav-select"
              value={selectedParent?.id || ''}
              onChange={e => handleParentChange(e.target.value)}
              className="px-3 py-2 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm font-semibold text-[#30251f]"
            >
              {navConfig.topLinks.map(link => {
                const grpCount = (link.groups || []).length;
                const itmCount = (link.groups || []).reduce(
                  (sum, g) => sum + (g.items || []).length,
                  0
                );
                return (
                  <option key={link.id} value={link.id}>
                    {link.label} ({grpCount} sub-sec, {itmCount} items)
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Add New Sub-section (Column / Group) */}
        <form
          onSubmit={handleAddGroup}
          className="flex flex-col sm:flex-row gap-3 bg-[#faf6f0] p-4 rounded-2xl border border-[#e6d7c3]"
        >
          <input
            type="text"
            required
            value={newGroupTitle}
            onChange={e => setNewGroupTitle(e.target.value)}
            placeholder="New sub-section title (e.g. TOPWEAR, BOTTOMWEAR, ACCESSORIES) *"
            className="flex-1 px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-white text-sm text-[#30251f] outline-none focus:border-[#a93226]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#a93226] to-[#e34b3d] text-white text-sm font-semibold shadow-md shadow-red-500/20 shrink-0"
          >
            <Plus size={16} /> Add Sub-section
          </button>
        </form>

        {/* Sub-sections Grid */}
        {selectedGroups.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#faf6f0] border border-dashed border-[#decbb3] text-center text-xs text-[#7c675a]">
            No sub-sections under <strong>{selectedParent?.label}</strong> yet.
            Add a sub-section above (like <strong>TOPWEAR</strong>) and then add
            items inside it.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {selectedGroups.map(group => {
              const draft = getDraft(group.id);
              const items = Array.isArray(group.items) ? group.items : [];
              const isEditingThisGroup = editingGroupId === group.id;

              return (
                <div
                  key={group.id}
                  className="p-5 rounded-2xl bg-[#faf6f0] border border-[#e6d7c3] space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Sub-section Header */}
                    <div className="flex items-center justify-between gap-2 border-b border-[#e6d7c3] pb-3">
                      {isEditingThisGroup ? (
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="text"
                            value={editingGroupTitle}
                            onChange={e => setEditingGroupTitle(e.target.value)}
                            className="flex-1 px-2.5 py-1.5 border border-[#decbb3] rounded-lg bg-white text-xs font-bold uppercase text-[#30251f]"
                          />
                          <button
                            type="button"
                            onClick={() => saveEditGroup(group.id)}
                            className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                            title="Save sub-section name"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingGroupId(null)}
                            className="p-1.5 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300"
                            title="Cancel"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#a93226]">
                            {group.title || 'UNTITLED SUB-SECTION'}
                          </h3>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#7c675a] border border-[#e6d7c3]">
                            {items.length} items
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-1">
                        {!isEditingThisGroup && (
                          <button
                            type="button"
                            onClick={() => startEditGroup(group)}
                            className="p-1.5 text-[#30251f] hover:text-[#a93226] hover:bg-white rounded-lg"
                            title="Rename sub-section"
                          >
                            <Pencil size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveGroup(group.id)}
                          className="p-1.5 text-[#a93226] hover:bg-white rounded-lg"
                          title="Delete sub-section"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Items inside this Sub-section */}
                    {items.length === 0 ? (
                      <p className="text-xs text-[#8b796c] italic">
                        No items inside {group.title} yet. Add one below.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {items.map(item => (
                          <div
                            key={item.id}
                            className="px-3 py-2 rounded-xl bg-white border border-[#e6d7c3] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-xs font-bold text-[#30251f] truncate">
                                  {item.title}
                                </p>
                                {item.badge && (
                                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9] shrink-0">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-mono text-[#8b796c] truncate">
                                {item.href}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveItemFromGroup(group.id, item.id)
                              }
                              className="p-1 text-[#a93226] hover:bg-[#fdf2f0] rounded-lg shrink-0"
                              title="Remove item"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add Item Form inside this Sub-section */}
                  <form
                    onSubmit={e => handleAddItemToGroup(e, group.id)}
                    className="pt-3 border-t border-[#e6d7c3] space-y-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={draft.title}
                        onChange={e =>
                          handleDraftTitleChange(group.id, e.target.value)
                        }
                        placeholder="Item name (e.g. Shirt, Jeans) *"
                        className="px-3 py-2 border border-[#decbb3] rounded-xl bg-white text-xs text-[#30251f] outline-none focus:border-[#a93226]"
                      />
                      <input
                        type="text"
                        value={draft.badge}
                        onChange={e =>
                          handleDraftFieldChange(
                            group.id,
                            'badge',
                            e.target.value
                          )
                        }
                        placeholder="Badge (e.g. New, Hot)"
                        className="px-3 py-2 border border-[#decbb3] rounded-xl bg-white text-xs text-[#30251f] outline-none focus:border-[#a93226]"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={draft.href}
                        onChange={e =>
                          handleDraftFieldChange(
                            group.id,
                            'href',
                            e.target.value
                          )
                        }
                        placeholder="/shop?category=Men&sub=Shirt"
                        className="flex-1 px-3 py-2 border border-[#decbb3] rounded-xl bg-white text-xs font-mono text-[#30251f] outline-none focus:border-[#a93226]"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#30251f] text-white text-xs font-semibold hover:bg-[#1f1713] shrink-0"
                      >
                        <Plus size={14} /> Add Item
                      </button>
                    </div>
                  </form>
                </div>
              );
            })}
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
            placeholder="Nav link label (e.g. Kids, Sports)"
            className="flex-1 px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
          />
          <input
            type="text"
            value={newTopLink.href}
            onChange={e =>
              setNewTopLink({ ...newTopLink, href: e.target.value })
            }
            placeholder="/shop?category=Kids"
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
            const grpCount = (link.groups || []).length;
            const itmCount = (link.groups || []).reduce(
              (sum, g) => sum + (g.items || []).length,
              0
            );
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
                    {grpCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#faf6f0] text-[#7c675a] border border-[#e6d7c3]">
                        <Layers size={11} /> {grpCount} sub-sec · {itmCount}{' '}
                        items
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
                    Manage Mega Menu ({grpCount})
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
