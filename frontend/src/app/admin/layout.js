'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  Package,
  Layers,
  Boxes,
  ShoppingCart,
  Users,
  Tag,
  CreditCard,
  Truck,
  FileText,
  Megaphone,
  Star,
  UserCog,
  BarChart3,
  Settings,
  ShieldCheck,
  Globe,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Navigation
} from 'lucide-react';

const MENU_GROUPS = [
  {
    title: 'Overview',
    items: [{ name: 'Dashboard', path: '/admin', icon: LayoutDashboard }]
  },
  {
    title: 'Catalog & Stock',
    items: [
      { name: 'Products', path: '/admin/products', icon: Package },
      { name: 'Categories', path: '/admin/categories', icon: Layers },
      { name: 'Inventory', path: '/admin/inventory', icon: Boxes },
      { name: 'Reviews', path: '/admin/reviews', icon: Star }
    ]
  },
  {
    title: 'Orders & Growth',
    items: [
      { name: 'Orders', path: '/admin/orders', icon: ShoppingCart },
      { name: 'Customers', path: '/admin/customers', icon: Users },
      { name: 'Coupons', path: '/admin/coupons', icon: Tag },
      { name: 'Payments (Demo)', path: '/admin/payments', icon: CreditCard },
      { name: 'Shipping (Demo)', path: '/admin/shipping', icon: Truck }
    ]
  },
  {
    title: 'Content & Reports',
    items: [
      { name: 'Navigation', path: '/admin/navigation', icon: Navigation },
      { name: 'Content & CMS', path: '/admin/cms', icon: FileText },
      { name: 'Marketing & SEO', path: '/admin/marketing', icon: Megaphone },
      { name: 'Reports', path: '/admin/reports', icon: BarChart3 }
    ]
  },
  {
    title: 'System & Security',
    items: [
      { name: 'Roles & Users', path: '/admin/users-roles', icon: UserCog },
      { name: 'Settings', path: '/admin/settings', icon: Settings },
      { name: 'Security', path: '/admin/security', icon: ShieldCheck }
    ]
  }
];

export default function AdminLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role !== 'admin') {
        router.replace('/');
      } else {
        setAuthorized(true);
      }
    }
  }, [user, loading, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (loading || !authorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f5eee4] text-[#30251f] px-4">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#e6d7c3] shadow-sm flex items-center justify-center mb-3">
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-[#a93226] border-t-transparent" />
        </div>
        <p className="text-sm font-medium text-[#6b584c]">
          Verifying Admin Access...
        </p>
      </div>
    );
  }

  const activeTitle =
    MENU_GROUPS.flatMap(g => g.items).find(
      item =>
        pathname === item.path ||
        (item.path !== '/admin' && pathname.startsWith(`${item.path}/`))
    )?.name || 'Dashboard';

  const SidebarBody = ({ isCompact = false }) => (
    <div className="flex flex-col h-full bg-[#30251f] text-[#f5eee4]/80 border-r border-white/10">
      {/* Brand Header */}
      <div className="h-18 px-4 flex items-center justify-between border-b border-white/10">
        <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#a93226] to-[#e34b3d] text-white flex items-center justify-center shadow-lg shadow-red-950/40 shrink-0">
            <ShoppingBag size={18} />
          </span>
          {!isCompact && (
            <div className="leading-tight truncate">
              <span className="block text-base font-bold tracking-[0.18em] uppercase text-white">
                Ventora.
              </span>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#d9a58c]">
                Admin Studio
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-2 rounded-xl text-[#d9a58c] hover:text-white hover:bg-white/10"
        >
          <X size={18} />
        </button>

        <button
          type="button"
          onClick={() => setCollapsed(prev => !prev)}
          aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex p-1.5 rounded-lg text-[#d9a58c] hover:text-white hover:bg-white/10 transition-colors"
        >
          {compactOrFalse(isCompact) ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronLeft size={16} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {MENU_GROUPS.map(group => (
          <div key={group.title}>
            {!isCompact && (
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89b89]">
                {group.title}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.path ||
                  (item.path !== '/admin' &&
                    pathname.startsWith(`${item.path}/`));

                return (
                  <Link
                    key={item.name}
                    href={item.path}
                    title={isCompact ? item.name : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#a93226] to-[#e34b3d] text-white shadow-md shadow-red-950/30'
                        : 'text-[#e7d8c9]/75 hover:text-white hover:bg-white/8'
                    } ${isCompact ? 'justify-center px-2' : ''}`}
                  >
                    <Icon size={18} className="shrink-0" />
                    {!isCompact && (
                      <span className="truncate">{item.name}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Links */}
      <div className="p-3 border-t border-white/10 space-y-1">
        <Link
          href="/"
          title={isCompact ? 'View Website' : undefined}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#e7d8c9]/75 hover:text-white hover:bg-white/8 transition-colors ${
            isCompact ? 'justify-center px-2' : ''
          }`}
        >
          <Globe size={18} className="shrink-0" />
          {!isCompact && <span>View Website</span>}
        </Link>

        <button
          type="button"
          onClick={logout}
          title={isCompact ? 'Logout' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:text-white hover:bg-rose-500/20 transition-colors ${
            isCompact ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut size={18} className="shrink-0" />
          {!isCompact && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f5eee4] text-[#30251f]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-40 transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <SidebarBody isCompact={collapsed} />
      </aside>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-[#30251f]/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] transform transition-transform duration-300 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarBody isCompact={false} />
      </aside>

      {/* Main Content */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          collapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        <header className="h-18 bg-[#faf6f0]/95 backdrop-blur-md border-b border-[#e6d7c3] sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl border border-[#decbb3] bg-white text-[#30251f] hover:bg-[#f5eee4]"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9]">
                  Ventora
                </span>
                <h1 className="text-lg sm:text-xl font-bold text-[#30251f] truncate">
                  {activeTitle}
                </h1>
              </div>
              <p className="text-xs text-[#7c675a] hidden sm:block truncate">
                Curated Store Management & Operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-[#30251f] leading-tight">
                {user.name}
              </p>
              <p className="text-xs text-[#7c675a] capitalize">
                {user.role || 'Admin'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#30251f] text-[#f5eee4] flex items-center justify-center font-bold uppercase border border-[#e6d7c3]">
              {user.name?.charAt(0) || 'A'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

function compactOrFalse(val) {
  return Boolean(val);
}
