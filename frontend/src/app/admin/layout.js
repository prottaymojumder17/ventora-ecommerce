'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tag,
  Settings,
  LogOut,
  Menu,
  Globe,
  Layers
} from 'lucide-react';

export default function AdminLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role !== 'admin') {
        alert('Access Denied. You are not an admin.');
        router.replace('/');
      } else {
        setIsAuthorized(true);
      }
    }
  }, [user, loading, router]);

  if (loading || !isAuthorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
        <p className="text-gray-500 font-medium">Verifying Admin Access...</p>
      </div>
    );
  }

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Products', path: '/admin/products', icon: <Package size={20} /> },
    {
      name: 'Categories',
      path: '/admin/categories',
      icon: <Layers size={20} />
    },
    { name: 'Orders', path: '/admin/orders', icon: <ShoppingCart size={20} /> },
    { name: 'Customers', path: '/admin/customers', icon: <Users size={20} /> },
    { name: 'Coupons', path: '/admin/coupons', icon: <Tag size={20} /> },
    { name: 'Settings', path: '/admin/settings', icon: <Settings size={20} /> }
  ];

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside
        className={`bg-primary text-white transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-64' : 'w-20'} fixed h-full z-50`}
      >
        <div className="h-20 flex items-center justify-between px-4 border-b border-white/10">
          <Link
            href="/admin"
            className={`text-2xl font-bold tracking-widest uppercase text-accent ${!isSidebarOpen && 'hidden'}`}
          >
            V.
          </Link>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-gray-400 hover:text-white p-1"
          >
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-grow py-6 space-y-2 px-3 overflow-y-auto">
          {menuItems.map(item => {
            const isActive =
              pathname === item.path || pathname.startsWith(`${item.path}/`);
            return (
              <Link
                key={item.name}
                href={item.path}
                className={`flex items-center gap-4 px-3 py-3 rounded-xl transition-colors ${isActive ? 'bg-accent text-white' : 'text-gray-400 hover:bg-white/10 hover:text-white'} ${!isSidebarOpen && 'justify-center'}`}
                title={item.name}
              >
                {item.icon}
                {isSidebarOpen && (
                  <span className="text-sm font-medium">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/"
            className={`flex items-center gap-4 px-3 py-3 rounded-xl text-gray-400 hover:bg-white/10 hover:text-white transition-colors ${!isSidebarOpen && 'justify-center'}`}
          >
            <Globe size={20} />
            {isSidebarOpen && (
              <span className="text-sm font-medium">View Website</span>
            )}
          </Link>
          <button
            onClick={logout}
            className={`w-full flex items-center gap-4 px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors ${!isSidebarOpen && 'justify-center'}`}
          >
            <LogOut size={20} />
            {isSidebarOpen && (
              <span className="text-sm font-medium">Logout</span>
            )}
          </button>
        </div>
      </aside>

      <div
        className={`flex-grow transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}
      >
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm sticky top-0 z-40">
          <h2 className="text-xl font-semibold text-gray-800">
            Admin Dashboard
          </h2>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-800">{user.name}</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
            <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold uppercase">
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}
