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
  ChevronDown
} from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { buildShopUrl } from '@/lib/catalogFilter';

import SearchModal from './SearchModal';
import CartDrawer from './CartDrawer';

const NAV_STORAGE_KEY = 'ventora_nav_config_v1';

const DEFAULT_NAV = {
  topLinks: [
    {
      id: 'nav-1',
      label: 'Shop',
      href: '/shop',
      visible: true,
      subItems: [
        {
          id: 'shop-sub-1',
          title: 'All Products',
          subtitle: 'Explore the complete catalog',
          href: '/shop'
        },
        {
          id: 'shop-sub-2',
          title: 'New Arrivals',
          subtitle: 'Fresh drops for this season',
          badge: 'New',
          href: buildShopUrl({ sub: 'New Arrivals' })
        }
      ]
    },
    {
      id: 'nav-2',
      label: 'Collections',
      href: '/shop',
      visible: true,
      subItems: [
        {
          id: 'col-sub-1',
          title: 'Signature Series',
          subtitle: 'Everyday essentials',
          href: buildShopUrl({ sub: 'Signature Series' })
        },
        {
          id: 'col-sub-2',
          title: 'Seasonal Edit',
          subtitle: 'Curated picks',
          href: buildShopUrl({ sub: 'Seasonal Edit' })
        }
      ]
    },
    {
      id: 'nav-3',
      label: 'Men',
      href: buildShopUrl({ category: 'Men' }),
      visible: true,
      subItems: [
        {
          id: 'men-sub-1',
          title: 'Shirts & Tops',
          subtitle: 'Casual & formal styles',
          href: buildShopUrl({ category: 'Men', sub: 'Shirts' })
        },
        {
          id: 'men-sub-2',
          title: 'Trousers & Denims',
          subtitle: 'Tailored & relaxed fits',
          href: buildShopUrl({ category: 'Men', sub: 'Trousers' })
        }
      ]
    },
    {
      id: 'nav-4',
      label: 'Women',
      href: buildShopUrl({ category: 'Women' }),
      visible: true,
      subItems: [
        {
          id: 'women-sub-1',
          title: 'Tops & Dresses',
          subtitle: 'Modern everyday wear',
          href: buildShopUrl({ category: 'Women', sub: 'Dresses' })
        },
        {
          id: 'women-sub-2',
          title: 'Outerwear',
          subtitle: 'Layered pieces',
          href: buildShopUrl({ category: 'Women', sub: 'Outerwear' })
        }
      ]
    },
    {
      id: 'nav-5',
      label: 'Accessories',
      href: buildShopUrl({ category: 'Accessories' }),
      visible: true,
      subItems: [
        {
          id: 'acc-sub-1',
          title: 'Bags & Wallets',
          subtitle: 'Daily carry',
          href: buildShopUrl({ category: 'Accessories', sub: 'Bags' })
        },
        {
          id: 'acc-sub-2',
          title: 'Belts & More',
          subtitle: 'Finishing touches',
          href: buildShopUrl({ category: 'Accessories', sub: 'Belts' })
        }
      ]
    },
    {
      id: 'nav-6',
      label: 'Sale',
      href: buildShopUrl({ sale: true }),
      visible: true,
      subItems: [
        {
          id: 'sale-sub-1',
          title: 'Clearance Deals',
          subtitle: 'Limited stock discounts',
          badge: 'Sale',
          href: buildShopUrl({ sale: true })
        }
      ]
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
          href: resolveNavHref(
            col?.href,
            col?.title ? { sub: col.title } : null
          )
        }))
      : [];

    const defaultByLabel = new Map(
      DEFAULT_NAV.topLinks.map(item => [item.label.toLowerCase(), item])
    );

    const topLinks =
      Array.isArray(saved?.topLinks) && saved.topLinks.length > 0
        ? saved.topLinks.map((link, idx) => {
            const label = String(link?.label || '').trim();
            const lowerLabel = label.toLowerCase();
            const fallbackLink = defaultByLabel.get(lowerLabel);

            const rawSubs = Array.isArray(link?.subItems) ? link.subItems : [];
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

            const sourceSubs =
              rawSubs.length > 0
                ? rawSubs
                : isCollections && savedCollections.length > 0
                  ? savedCollections
                  : fallbackLink?.subItems || [];

            const normalizedSubs = sourceSubs
              .filter(sub => String(sub?.title || '').trim())
              .map((sub, subIdx) => {
                const subTitle = String(sub?.title || '').trim();
                const subParams = subTitle
                  ? isCollections || isShopAll || isSale
                    ? { sub: subTitle }
                    : { category: label, sub: subTitle }
                  : null;

                return {
                  ...sub,
                  id: sub?.id || `sub-${idx + 1}-${subIdx + 1}`,
                  href: resolveNavHref(sub?.href, subParams)
                };
              });

            return {
              ...(fallbackLink || {}),
              ...link,
              id: link?.id || fallbackLink?.id || `nav-${idx + 1}`,
              label: label || fallbackLink?.label || '',
              href: parentHref,
              visible: link?.visible !== false,
              subItems: normalizedSubs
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

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
      <header className="sticky top-0 z-50 bg-[#e8dcc8] border-b border-[#d4c4a8] shadow-md w-full">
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
              const subItems = Array.isArray(link.subItems)
                ? link.subItems
                : [];
              const hasSub = subItems.length > 0;
              const isOpen = hasSub && hoveredNavId === link.id;

              return (
                <div
                  key={link.id}
                  className="relative"
                  onMouseEnter={() => {
                    if (hasSub) handleOpenHover(link.id);
                  }}
                  onMouseLeave={() => {
                    if (hasSub) handleCloseHover();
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
                    {hasSub && (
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
                      className="absolute left-0 top-full pt-2 w-80 z-50"
                    >
                      <div className="bg-white rounded-2xl shadow-xl border border-[#e6d7c3] p-2.5 max-h-[75vh] overflow-y-auto animate-slide-down">
                        <div className="space-y-1">
                          {subItems.map(sub => (
                            <Link
                              key={sub.id}
                              href={sub.href || '/shop'}
                              onClick={() => setHoveredNavId(null)}
                              className="group/sub block px-3.5 py-2.5 rounded-xl text-[#30251f] hover:bg-red-50/70 hover:text-red-500 hover:translate-x-1 transition-all duration-200 ease-out"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="relative text-sm font-semibold text-current transition-colors duration-200">
                                  {sub.title}
                                  <span className="absolute left-0 -bottom-0.5 h-[1.5px] w-0 bg-red-500 rounded-full transition-all duration-300 ease-out group-hover/sub:w-full" />
                                </span>
                                {sub.badge && (
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-red-50 text-red-500 border border-red-200">
                                    {sub.badge}
                                  </span>
                                )}
                              </div>
                              {sub.subtitle && (
                                <p className="text-xs text-gray-500 group-hover/sub:text-red-400 transition-colors duration-200 mt-0.5">
                                  {sub.subtitle}
                                </p>
                              )}
                            </Link>
                          ))}
                        </div>

                        {link.href && (
                          <div className="mt-2 pt-2 border-t border-gray-100">
                            <Link
                              href={link.href}
                              onClick={() => setHoveredNavId(null)}
                              className="block text-center text-xs font-semibold text-red-500 hover:text-red-600 hover:underline py-1.5 transition-colors duration-200"
                            >
                              View All {link.label}
                            </Link>
                          </div>
                        )}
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
          <div className="md:hidden bg-[#e8dcc8] border-t border-[#d4c4a8] px-5 py-6 space-y-4 shadow-xl absolute w-full left-0 animate-slide-down">
            {visibleNavLinks.map(link => {
              const subs = Array.isArray(link.subItems) ? link.subItems : [];
              return (
                <div key={link.id} className="space-y-1">
                  <Link
                    href={link.href || '/shop'}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block text-lg font-medium text-primary hover:text-red-500 hover:translate-x-1 transition-all duration-300"
                  >
                    {link.label}
                  </Link>

                  {subs.length > 0 && (
                    <div className="pl-3 space-y-1.5 border-l-2 border-[#c8b698] mt-1">
                      {subs.map(sub => (
                        <Link
                          key={sub.id}
                          href={sub.href || '/shop'}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="block text-sm text-gray-700 hover:text-red-500 transition-colors"
                        >
                          {sub.title} {sub.badge ? `(${sub.badge})` : ''}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="border-t border-[#d4c4a8] pt-4 mt-4 space-y-4">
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
