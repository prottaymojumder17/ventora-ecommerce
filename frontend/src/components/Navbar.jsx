'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

import {
  Search,
  User,
  ShoppingBag,
  Heart,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  Package,
  ChevronDown,
  ArrowRight
} from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { buildShopUrl } from '@/lib/catalogFilter';

import SearchModal from './SearchModal';
import CartDrawer from './CartDrawer';

const NAV_STORAGE_KEY = 'ventora_nav_config_v1';
const MAX_FEATURED_IMAGES = 4;

const DEFAULT_NAV = {
  topLinks: [
    {
      id: 'nav-1',
      label: 'Shop',
      href: '/shop',
      visible: true,
      groups: [],
      featuredTitle: 'NEW ARRIVALS',
      featuredItems: [],
      subItems: []
    },
    {
      id: 'nav-2',
      label: 'Collections',
      href: '/shop',
      visible: true,
      groups: [],
      featuredTitle: 'NEW ARRIVALS',
      featuredItems: [],
      subItems: []
    },
    {
      id: 'nav-3',
      label: 'Men',
      href: buildShopUrl({ category: 'Men' }),
      visible: true,
      groups: [
        {
          id: 'grp-men-1',
          title: 'TOPWEAR',
          items: [
            {
              id: 'itm-1',
              title: 'Half Sleeve T-shirt',
              href: buildShopUrl({
                category: 'Men',
                sub: 'Half Sleeve T-shirt'
              })
            },
            {
              id: 'itm-2',
              title: 'Full Sleeve T-shirt',
              href: buildShopUrl({
                category: 'Men',
                sub: 'Full Sleeve T-shirt'
              })
            },
            {
              id: 'itm-3',
              title: 'Polo T-shirt',
              href: buildShopUrl({ category: 'Men', sub: 'Polo T-shirt' })
            },
            {
              id: 'itm-4',
              title: 'Shirt',
              href: buildShopUrl({ category: 'Men', sub: 'Shirt' })
            },
            {
              id: 'itm-5',
              title: 'Panjabi',
              href: buildShopUrl({ category: 'Men', sub: 'Panjabi' })
            },
            {
              id: 'itm-6',
              title: 'Hoodie',
              href: buildShopUrl({ category: 'Men', sub: 'Hoodie' })
            },
            {
              id: 'itm-7',
              title: 'Jacket',
              href: buildShopUrl({ category: 'Men', sub: 'Jacket' })
            },
            {
              id: 'itm-8',
              title: 'Sweatshirt',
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
              href: buildShopUrl({ category: 'Men', sub: 'Comfy Trouser' })
            },
            {
              id: 'itm-10',
              title: 'Sports Trouser',
              href: buildShopUrl({ category: 'Men', sub: 'Sports Trouser' })
            },
            {
              id: 'itm-11',
              title: 'Jeans',
              href: buildShopUrl({ category: 'Men', sub: 'Jeans' })
            },
            {
              id: 'itm-12',
              title: 'Joggers',
              href: buildShopUrl({ category: 'Men', sub: 'Joggers' })
            },
            {
              id: 'itm-13',
              title: 'Cargo Pants',
              href: buildShopUrl({ category: 'Men', sub: 'Cargo Pants' })
            },
            {
              id: 'itm-14',
              title: 'Chino Pants',
              href: buildShopUrl({ category: 'Men', sub: 'Chino Pants' })
            },
            {
              id: 'itm-15',
              title: 'Shorts',
              href: buildShopUrl({ category: 'Men', sub: 'Shorts' })
            },
            {
              id: 'itm-16',
              title: 'Pajama',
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
              href: buildShopUrl({ category: 'Men', sub: 'Face Mask' })
            },
            {
              id: 'itm-18',
              title: 'Underwear',
              href: buildShopUrl({ category: 'Men', sub: 'Underwear' })
            },
            {
              id: 'itm-19',
              title: 'Socks',
              href: buildShopUrl({ category: 'Men', sub: 'Socks' })
            },
            {
              id: 'itm-20',
              title: 'Wallet',
              href: buildShopUrl({ category: 'Men', sub: 'Wallet' })
            },
            {
              id: 'itm-21',
              title: 'Belt',
              href: buildShopUrl({ category: 'Men', sub: 'Belt' })
            },
            {
              id: 'itm-22',
              title: 'Cap',
              href: buildShopUrl({ category: 'Men', sub: 'Cap' })
            }
          ]
        }
      ],
      featuredTitle: 'NEW ARRIVALS',
      featuredItems: [],
      subItems: []
    },
    {
      id: 'nav-4',
      label: 'Women',
      href: buildShopUrl({ category: 'Women' }),
      visible: true,
      groups: [],
      featuredTitle: 'NEW ARRIVALS',
      featuredItems: [],
      subItems: []
    },
    {
      id: 'nav-5',
      label: 'Accessories',
      href: buildShopUrl({ category: 'Accessories' }),
      visible: true,
      groups: [],
      featuredTitle: 'NEW ARRIVALS',
      featuredItems: [],
      subItems: []
    },
    {
      id: 'nav-6',
      label: 'Sale',
      href: buildShopUrl({ sale: true }),
      visible: true,
      groups: [],
      featuredTitle: 'NEW ARRIVALS',
      featuredItems: [],
      subItems: []
    }
  ],
  collectionItems: []
};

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

const normalizeItem = (
  item,
  linkLabel,
  isGlobalCollection,
  parentIdx,
  grpIdx,
  itemIdx
) => {
  const title = String(item?.title || item?.label || '').trim();
  const params = title
    ? isGlobalCollection
      ? { sub: title }
      : { category: linkLabel, sub: title }
    : null;

  return {
    id: item?.id || `itm-${parentIdx + 1}-${grpIdx + 1}-${itemIdx + 1}`,
    title,
    subtitle: String(item?.subtitle || '').trim(),
    badge: String(item?.badge || '').trim(),
    href: resolveNavHref(item?.href, params)
  };
};

const normalizeFeaturedItems = (rawFeatured, parentIdx) => {
  if (!Array.isArray(rawFeatured)) return [];
  return rawFeatured
    .map((feat, fIdx) => {
      const title = String(feat?.title || feat?.label || '').trim();
      const imageUrl = String(
        feat?.imageUrl || feat?.image || feat?.src || ''
      ).trim();
      const href = String(feat?.href || '').trim() || '/shop';
      return {
        id: feat?.id || `feat-${parentIdx + 1}-${fIdx + 1}`,
        title,
        imageUrl,
        href
      };
    })
    .filter(f => f.imageUrl || f.title)
    .slice(0, MAX_FEATURED_IMAGES);
};

const readNavConfig = () => {
  if (typeof window === 'undefined') return DEFAULT_NAV;
  try {
    const raw = localStorage.getItem(NAV_STORAGE_KEY);
    if (!raw) return DEFAULT_NAV;
    const saved = JSON.parse(raw);

    const savedCollections = Array.isArray(saved?.collectionItems)
      ? saved.collectionItems.map((col, idx) => ({
          ...col,
          id: col?.id || `col-${idx + 1}`,
          title: String(col?.title || '').trim(),
          href: resolveNavHref(
            col?.href,
            col?.title ? { sub: col.title } : null
          )
        }))
      : [];

    const topLinks =
      Array.isArray(saved?.topLinks) && saved.topLinks.length > 0
        ? saved.topLinks.map((link, idx) => {
            const label = String(link?.label || '').trim();
            const lowerLabel = label.toLowerCase();

            const isShopAll = lowerLabel === 'shop' || lowerLabel === 'all';
            const isSale = lowerLabel === 'sale';
            const isCollections =
              lowerLabel === 'collections' || link?.href === '/collections';

            let parentParams = null;
            if (isSale) {
              parentParams = { sale: true };
            } else if (!isShopAll && !isCollections && label) {
              parentParams = { category: label };
            }

            const parentHref = isShopAll
              ? '/shop'
              : resolveNavHref(link?.href, parentParams);

            const isGlobalCollection = isCollections || isShopAll || isSale;
            const rawGroups = Array.isArray(link?.groups) ? link.groups : [];
            const rawSubs = Array.isArray(link?.subItems) ? link.subItems : [];

            let normalizedGroups = [];

            if (rawGroups.length > 0) {
              normalizedGroups = rawGroups
                .map((grp, gIdx) => {
                  const grpTitle = String(grp?.title || grp?.name || '').trim();
                  const grpItems = Array.isArray(grp?.items)
                    ? grp.items
                        .filter(it =>
                          String(it?.title || it?.label || '').trim()
                        )
                        .map((it, iIdx) =>
                          normalizeItem(
                            it,
                            label,
                            isGlobalCollection,
                            idx,
                            gIdx,
                            iIdx
                          )
                        )
                    : [];

                  return {
                    id: grp?.id || `grp-${idx + 1}-${gIdx + 1}`,
                    title: grpTitle,
                    items: grpItems
                  };
                })
                .filter(g => g.title || g.items.length > 0);
            } else {
              const fallbackSource =
                rawSubs.length > 0
                  ? rawSubs
                  : isCollections && savedCollections.length > 0
                    ? savedCollections
                    : [];

              const mappedItems = fallbackSource
                .filter(sub => String(sub?.title || '').trim())
                .map((sub, sIdx) =>
                  normalizeItem(sub, label, isGlobalCollection, idx, 0, sIdx)
                );

              if (mappedItems.length > 0) {
                normalizedGroups = [
                  {
                    id: `grp-${idx + 1}-default`,
                    title: isCollections ? 'COLLECTIONS' : 'CATEGORIES',
                    items: mappedItems
                  }
                ];
              }
            }

            const featuredTitle =
              String(link?.featuredTitle || '').trim() || 'NEW ARRIVALS';
            const featuredItems = normalizeFeaturedItems(
              link?.featuredItems,
              idx
            );

            return {
              ...link,
              id: link?.id || `nav-${idx + 1}`,
              label,
              href: parentHref,
              visible: link?.visible !== false,
              groups: normalizedGroups,
              featuredTitle,
              featuredItems,
              subItems: rawSubs
            };
          })
        : DEFAULT_NAV.topLinks;

    return {
      topLinks,
      collectionItems: savedCollections
    };
  } catch {
    return DEFAULT_NAV;
  }
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const { wishlistItems } = useWishlist();

  const [navConfig, setNavConfig] = useState(DEFAULT_NAV);
  const [hoveredNavId, setHoveredNavId] = useState(null);
  const [avatarSrc, setAvatarSrc] = useState('');

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedMobileNavId, setExpandedMobileNavId] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navContainerRef = useRef(null);
  const profileRef = useRef(null);
  const hoverTimerRef = useRef(null);

  useEffect(() => {
    setNavConfig(readNavConfig());

    const syncNavConfig = () => {
      setNavConfig(readNavConfig());
    };

    window.addEventListener('ventora-nav-updated', syncNavConfig);
    window.addEventListener('storage', syncNavConfig);

    return () => {
      window.removeEventListener('ventora-nav-updated', syncNavConfig);
      window.removeEventListener('storage', syncNavConfig);
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setAvatarSrc('');
      return;
    }
    let cachedAvatar = '';
    try {
      cachedAvatar =
        localStorage.getItem(
          user._id ? `ventora_avatar_${user._id}` : 'ventora_avatar_default'
        ) || '';
    } catch {
      cachedAvatar = '';
    }
    setAvatarSrc(user.avatar || cachedAvatar || '');
  }, [user]);

  useEffect(() => {
    const handleClickOutside = event => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target)
      ) {
        setHoveredNavId(null);
      }
    };

    const handleEscape = event => {
      if (event.key === 'Escape') {
        setHoveredNavId(null);
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  const handleOpenHover = id => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setHoveredNavId(id);
  };

  const handleCloseHover = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setHoveredNavId(null);
    }, 150);
  };

  const handleLogout = () => {
    setIsProfileOpen(false);
    logout();
  };

  const visibleNavLinks = navConfig.topLinks.filter(
    link => link && link.visible !== false
  );

  const hoverStyle =
    'transition-all duration-300 ease-in-out hover:text-red-500';

  const iconHoverStyle =
    'p-1 transition-all duration-300 ease-in-out hover:text-red-500 hover:scale-110 active:scale-95';

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#e8dcc8] border-b border-[#d4c4a8] shadow-md w-full">
        <div className="w-full px-4 md:px-12 flex items-center justify-between h-20">
          <button
            type="button"
            className="md:hidden p-2 text-primary hover:text-red-500 transition-colors duration-300 group"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <X
                size={24}
                className="transition-transform duration-300 ease-in-out group-hover:rotate-90"
              />
            ) : (
              <Menu
                size={24}
                className="transition-transform duration-300 ease-in-out group-hover:rotate-90"
              />
            )}
          </button>

          <Link
            href="/"
            className="text-2xl font-bold tracking-widest uppercase text-primary hover:text-red-500 transition-all duration-300 hover:scale-105"
          >
            Ventora.
          </Link>

          <nav
            ref={navContainerRef}
            className="hidden md:flex items-center gap-8 text-sm font-medium text-primary"
          >
            {visibleNavLinks.map(link => {
              const groups = Array.isArray(link.groups) ? link.groups : [];
              const featuredItems = Array.isArray(link.featuredItems)
                ? link.featuredItems.slice(0, MAX_FEATURED_IMAGES)
                : [];
              const hasFeatured = featuredItems.length > 0;
              const hasMegaMenu = groups.length > 0 || hasFeatured;
              const isOpen = hasMegaMenu && hoveredNavId === link.id;

              return (
                <div
                  key={link.id}
                  className="static"
                  onMouseEnter={() => {
                    if (hasMegaMenu) handleOpenHover(link.id);
                  }}
                  onMouseLeave={() => {
                    if (hasMegaMenu) handleCloseHover();
                  }}
                >
                  <Link
                    href={link.href || '/shop'}
                    onClick={() => setHoveredNavId(null)}
                    className={`relative py-2 inline-flex items-center gap-1 group ${hoverStyle} ${
                      link.label === 'Sale' ? 'font-semibold' : ''
                    }`}
                  >
                    <span>{link.label}</span>
                    {hasMegaMenu && (
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                    <span className="absolute left-0 -bottom-0.5 h-[2px] w-0 bg-red-500 rounded-full transition-all duration-300 ease-out group-hover:w-full" />
                  </Link>

                  {isOpen && (
                    <div
                      onMouseEnter={() => handleOpenHover(link.id)}
                      onMouseLeave={handleCloseHover}
                      className="fixed left-0 right-0 top-20 z-50 px-4 sm:px-8 pt-1 pointer-events-none"
                    >
                      <div className="max-w-6xl mx-auto pointer-events-auto bg-white rounded-xl shadow-[0_18px_45px_rgba(0,0,0,0.16)] border border-gray-200/80 overflow-hidden animate-slide-down">
                        <div className="px-6 py-5 sm:px-8 sm:py-6">
                          <div
                            className={
                              hasFeatured
                                ? 'grid grid-cols-1 lg:grid-cols-12 gap-7 items-start'
                                : ''
                            }
                          >
                            {groups.length > 0 && (
                              <div
                                className={
                                  hasFeatured
                                    ? 'lg:col-span-6 space-y-4'
                                    : 'space-y-4'
                                }
                              >
                                <div
                                  className={
                                    hasFeatured
                                      ? 'grid grid-cols-2 sm:grid-cols-3 gap-5'
                                      : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6'
                                  }
                                >
                                  {groups.map(group => (
                                    <div key={group.id} className="space-y-2">
                                      {group.title && (
                                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-red-500">
                                          {group.title}
                                        </h4>
                                      )}
                                      <ul className="space-y-1">
                                        {(group.items || []).map(item => (
                                          <li key={item.id}>
                                            <Link
                                              href={item.href || '/shop'}
                                              onClick={() =>
                                                setHoveredNavId(null)
                                              }
                                              className="group/item inline-flex items-center gap-1.5 text-[12.5px] text-gray-700 hover:text-red-500 hover:translate-x-0.5 transition-all duration-150"
                                            >
                                              <span>{item.title}</span>
                                              {item.badge && (
                                                <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-50 text-red-500 border border-red-200">
                                                  {item.badge}
                                                </span>
                                              )}
                                            </Link>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ))}
                                </div>

                                {link.href && (
                                  <div className="pt-1">
                                    <Link
                                      href={link.href}
                                      onClick={() => setHoveredNavId(null)}
                                      className="inline-flex items-center gap-1 text-[13px] font-medium text-red-500 hover:text-red-600 transition-colors"
                                    >
                                      <span>View All {link.label}</span>
                                      <ArrowRight size={14} />
                                    </Link>
                                  </div>
                                )}
                              </div>
                            )}

                            {hasFeatured && (
                              <div
                                className={
                                  groups.length > 0
                                    ? 'lg:col-span-6 space-y-2.5'
                                    : 'space-y-2.5'
                                }
                              >
                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-red-500">
                                  {link.featuredTitle || 'NEW ARRIVALS'}
                                </h4>
                                <div className="grid grid-cols-2 gap-3.5">
                                  {featuredItems.map(feat => (
                                    <Link
                                      key={feat.id}
                                      href={feat.href || '/shop'}
                                      onClick={() => setHoveredNavId(null)}
                                      className="group/card flex flex-col items-center rounded-md bg-[#faf9f7] border border-gray-100 p-2 hover:border-red-200 transition-colors"
                                    >
                                      {feat.imageUrl ? (
                                        <div className="h-28 w-full rounded bg-white flex items-center justify-center overflow-hidden">
                                          <img
                                            src={feat.imageUrl}
                                            alt={feat.title || 'Featured item'}
                                            className="max-h-full max-w-full object-contain group-hover/card:scale-105 transition-transform duration-300"
                                          />
                                        </div>
                                      ) : (
                                        <div className="h-28 w-full rounded bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                                          No Image
                                        </div>
                                      )}
                                      {feat.title && (
                                        <p className="mt-1.5 w-full text-center text-[11px] text-gray-600 group-hover/card:text-red-500 truncate transition-colors">
                                          {feat.title}
                                        </p>
                                      )}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {!groups.length && link.href && (
                            <div className="mt-4 pt-3 border-t border-gray-100">
                              <Link
                                href={link.href}
                                onClick={() => setHoveredNavId(null)}
                                className="inline-flex items-center gap-1 text-[13px] font-medium text-red-500 hover:text-red-600 transition-colors"
                              >
                                <span>View All {link.label}</span>
                                <ArrowRight size={14} />
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center space-x-4 md:space-x-6 text-primary">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className={iconHoverStyle}
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            {user ? (
              <div className="hidden md:block relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className={`flex items-center gap-2 text-sm font-medium focus:outline-none ${hoverStyle}`}
                >
                  {avatarSrc && (
                    <img
                      src={avatarSrc}
                      alt={user.name}
                      className="w-6 h-6 rounded-full object-cover border border-[#c8b698]"
                    />
                  )}
                  <span>Hi, {user.name.split(' ')[0]}</span>
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-300 ${
                      isProfileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-4 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-slide-down">
                    <div className="px-4 py-3 border-b border-gray-100 mb-2">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user.email}
                      </p>
                      <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-red-50 text-red-500">
                        {user.role}
                      </span>
                    </div>

                    <Link
                      href="/account"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:text-red-500 hover:bg-red-50 transition-all duration-200"
                    >
                      <User size={16} />
                      My Profile
                    </Link>

                    <Link
                      href="/account"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:text-red-500 hover:bg-red-50 transition-all duration-200"
                    >
                      <Package size={16} />
                      My Orders
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:text-red-500 hover:bg-red-50 transition-all duration-200"
                      >
                        <LayoutDashboard size={16} />
                        Admin Dashboard
                      </Link>
                    )}

                    <div className="border-t border-gray-100 mt-2 pt-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-all duration-200"
                      >
                        <LogOut size={16} />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className={`hidden md:flex items-center gap-1 ${hoverStyle}`}
              >
                <User size={20} />
                <span className="text-sm font-medium">Login</span>
              </Link>
            )}

            <Link
              href="/wishlist"
              className={`relative ${iconHoverStyle}`}
              aria-label="Wishlist"
            >
              <Heart size={20} />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className={`relative ${iconHoverStyle}`}
              aria-label="Shopping cart"
            >
              <ShoppingBag size={20} />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {cartItems.length}
              </span>
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden bg-[#e8dcc8] border-t border-[#d4c4a8] px-5 py-6 space-y-4 shadow-xl absolute w-full left-0 max-h-[82vh] overflow-y-auto animate-slide-down">
            {visibleNavLinks.map(link => {
              const groups = Array.isArray(link.groups) ? link.groups : [];
              const featuredItems = Array.isArray(link.featuredItems)
                ? link.featuredItems.slice(0, MAX_FEATURED_IMAGES)
                : [];
              const hasGroups = groups.length > 0 || featuredItems.length > 0;
              const isExpanded = expandedMobileNavId === link.id;

              return (
                <div
                  key={link.id}
                  className="space-y-2 border-b border-[#d4c4a8]/60 pb-3"
                >
                  <div className="flex items-center justify-between">
                    <Link
                      href={link.href || '/shop'}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-lg font-medium text-primary hover:text-red-500 transition-colors"
                    >
                      {link.label}
                    </Link>

                    {hasGroups && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMobileNavId(isExpanded ? null : link.id)
                        }
                        className="p-1.5 text-primary hover:text-red-500"
                        aria-label={`Toggle ${link.label} categories`}
                      >
                        <ChevronDown
                          size={18}
                          className={`transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasGroups && isExpanded && (
                    <div className="pl-3 space-y-3 border-l-2 border-[#c8b698] mt-2">
                      {groups.map(group => (
                        <div key={group.id} className="space-y-1.5">
                          {group.title && (
                            <p className="text-xs font-bold uppercase tracking-wider text-red-500">
                              {group.title}
                            </p>
                          )}
                          <div className="space-y-1 pl-2">
                            {(group.items || []).map(item => (
                              <Link
                                key={item.id}
                                href={item.href || '/shop'}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="block text-sm text-gray-700 hover:text-red-500 transition-colors"
                              >
                                {item.title}{' '}
                                {item.badge ? `(${item.badge})` : ''}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}

                      {featuredItems.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <p className="text-xs font-bold uppercase tracking-wider text-red-500">
                            {link.featuredTitle || 'NEW ARRIVALS'}
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {featuredItems.map(feat => (
                              <Link
                                key={feat.id}
                                href={feat.href || '/shop'}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex flex-col items-center rounded-lg bg-white/80 p-1.5 border border-[#d4c4a8]"
                              >
                                {feat.imageUrl && (
                                  <div className="h-20 w-full rounded bg-white flex items-center justify-center overflow-hidden">
                                    <img
                                      src={feat.imageUrl}
                                      alt={feat.title || 'Featured'}
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                )}
                                {feat.title && (
                                  <p className="mt-1 w-full text-center text-xs text-gray-700 truncate">
                                    {feat.title}
                                  </p>
                                )}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-2 space-y-4">
              {user ? (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold overflow-hidden">
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        user.name.charAt(0)
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-primary">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>

                  <Link
                    href="/account"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-primary hover:text-red-500 transition-colors duration-300"
                  >
                    My Account
                  </Link>

                  <Link
                    href="/account"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-primary hover:text-red-500 transition-colors duration-300"
                  >
                    My Orders
                  </Link>

                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-primary hover:text-red-500 transition-colors duration-300"
                    >
                      Admin Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="block text-red-500 hover:text-red-700 transition-colors duration-300"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block text-lg font-medium text-primary hover:text-red-500 transition-colors duration-300"
                >
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

