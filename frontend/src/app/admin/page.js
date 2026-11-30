'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { formatPrice } from '@/lib/formatPrice';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  Clock,
  XCircle,
  AlertTriangle,
  ArrowUpRight,
  Wallet,
  Calendar,
  Navigation
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const TIMEFRAMES = [
  { id: 'today', label: 'Today', days: 1 },
  { id: 'week', label: '7 Days', days: 7 },
  { id: 'month', label: '30 Days', days: 30 },
  { id: 'year', label: '1 Year', days: 365 }
];

export default function AdminDashboard() {
  const [timeframe, setTimeframe] = useState('week');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const [ordersRes, productsRes, usersRes] = await Promise.all([
          api
            .get('/orders/all', { headers })
            .catch(() => ({ data: { orders: [] } })),
          api.get('/products').catch(() => ({ data: { products: [] } })),
          api
            .get('/auth/users', { headers })
            .catch(() => ({ data: { users: [] } }))
        ]);

        setOrders(ordersRes.data?.orders || []);
        setProducts(productsRes.data?.products || []);
        setUsers(usersRes.data?.users || []);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const scopedOrders = useMemo(() => {
    const days = TIMEFRAMES.find(t => t.id === timeframe)?.days || 7;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return orders.filter(order => {
      const ts = new Date(order.createdAt || Date.now()).getTime();
      return ts >= cutoff;
    });
  }, [orders, timeframe]);

  const summary = useMemo(() => {
    const validOrders = scopedOrders.filter(o => o.status !== 'Cancelled');
    const pendingCount = scopedOrders.filter(
      o => o.status === 'Pending'
    ).length;
    const cancelledCount = scopedOrders.filter(
      o => o.status === 'Cancelled'
    ).length;

    const revenue = validOrders.reduce(
      (acc, o) => acc + (Number(o.totalPrice) || 0),
      0
    );
    const estProfit = Math.round(revenue * 0.3);

    const lowStock = products.filter(p => (Number(p.stock) || 0) <= 10);

    const productMap = new Map();
    orders.forEach(order => {
      if (order.status === 'Cancelled') return;
      (order.orderItems || []).forEach(item => {
        const key = item.product || item.name;
        const current = productMap.get(key) || {
          name: item.name,
          qty: 0,
          amount: 0
        };
        const q = Number(item.quantity) || 1;
        current.qty += q;
        current.amount += q * (Number(item.price) || 0);
        productMap.set(key, current);
      });
    });

    const topSelling = Array.from(productMap.values())
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    return {
      revenue,
      estProfit,
      ordersCount: scopedOrders.length,
      pendingCount,
      cancelledCount,
      customersCount: users.length,
      productsCount: products.length,
      lowStock,
      topSelling
    };
  }, [scopedOrders, orders, products, users]);

  const chartSeries = useMemo(() => {
    const points = timeframe === 'today' ? 6 : timeframe === 'week' ? 7 : 10;
    const list = [];
    for (let i = points - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      list.push({
        isoDay: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        }),
        sales: 0
      });
    }

    scopedOrders.forEach(order => {
      if (order.status === 'Cancelled' || !order.createdAt) return;
      const day = new Date(order.createdAt).toISOString().slice(0, 10);
      const match = list.find(item => item.isoDay === day);
      if (match) {
        match.sales += Number(order.totalPrice) || 0;
      }
    });

    return list;
  }, [scopedOrders, timeframe]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-900 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Timeframe Switcher + Navigation Customizer Link */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-50 text-red-600">
            <Calendar size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">Sales Overview</h2>
            <p className="text-xs text-gray-500">
              Filter store performance by time range
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/navigation"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#30251f] text-white text-xs font-semibold hover:bg-[#1f1713] transition-colors"
          >
            <Navigation size={14} /> Navigation Customizer
          </Link>

          <div className="inline-flex bg-gray-100 p-1 rounded-xl">
            {TIMEFRAMES.map(tf => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTimeframe(tf.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  timeframe === tf.id
                    ? 'bg-white text-gray-900 shadow-2xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80">
          <div className="flex items-center justify-between mb-3">
            <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp size={20} />
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              Sales
            </span>
          </div>
          <p className="text-xs font-medium text-gray-500">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            ৳{formatPrice(summary.revenue)}
          </p>
          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
            <Wallet size={13} className="text-emerald-600" />
            Est. Profit: ৳{formatPrice(summary.estProfit)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200/80">
          <div className="flex items-center justify-between mb-3">
            <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag size={20} />
            </span>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-0.5"
            >
              Orders <ArrowUpRight size={13} />
            </Link>
          </div>
          <p className="text-xs font-medium text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {summary.ordersCount}
          </p>
          <div className="flex items-center gap-3 text-xs mt-2">
            <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
              <Clock size={12} /> {summary.pendingCount} Pending
            </span>
            <span className="inline-flex items-center gap-1 text-rose-600 font-medium">
              <XCircle size={12} /> {summary.cancelledCount} Cancelled
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200/80">
          <div className="flex items-center justify-between mb-3">
            <span className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <Users size={20} />
            </span>
            <Link
              href="/admin/customers"
              className="text-xs font-semibold text-purple-600 hover:underline inline-flex items-center gap-0.5"
            >
              Users <ArrowUpRight size={13} />
            </Link>
          </div>
          <p className="text-xs font-medium text-gray-500">Total Customers</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {summary.customersCount}
          </p>
          <p className="text-xs text-gray-500 mt-2">Registered members</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200/80">
          <div className="flex items-center justify-between mb-3">
            <span className="p-2.5 rounded-xl bg-orange-50 text-orange-600">
              <Package size={20} />
            </span>
            <Link
              href="/admin/inventory"
              className="text-xs font-semibold text-orange-600 hover:underline inline-flex items-center gap-0.5"
            >
              Inventory <ArrowUpRight size={13} />
            </Link>
          </div>
          <p className="text-xs font-medium text-gray-500">Total Products</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {summary.productsCount}
          </p>
          <p className="text-xs text-amber-700 font-medium mt-2 flex items-center gap-1">
            <AlertTriangle size={13} />
            {summary.lowStock.length} Low stock alerts
          </p>
        </div>
      </div>

      {/* Chart + Recent Orders */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80">
          <div className="mb-5">
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              Sales Graph
            </h3>
            <p className="text-xs text-gray-500">
              Revenue curve for the selected window
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartSeries}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#dc2626" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#dc2626" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={v => `৳${v}`}
                />
                <Tooltip
                  formatter={value => [`৳${formatPrice(value)}`, 'Sales']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#dc2626"
                  strokeWidth={2.5}
                  fill="url(#salesFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              Recent Orders
            </h3>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              See all
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {orders.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-12">
                No recent orders
              </p>
            ) : (
              orders.slice(0, 5).map(order => (
                <div
                  key={order._id}
                  className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {order.shippingAddress?.fullName || 'Customer'}
                    </p>
                    <p className="text-xs text-gray-500 font-mono">
                      #{order._id?.slice(-6).toUpperCase()}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-900">
                      ৳{formatPrice(order.totalPrice)}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        order.status === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-700'
                          : order.status === 'Cancelled'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {order.status || 'Pending'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Top Selling + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4">
            Top Selling Products
          </h3>
          {summary.topSelling.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              No sales records yet
            </p>
          ) : (
            <div className="space-y-3">
              {summary.topSelling.map((prod, idx) => (
                <div
                  key={`${prod.name}-${idx}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {prod.name}
                      </p>
                      <p className="text-xs text-gray-500">{prod.qty} sold</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 shrink-0">
                    ৳{formatPrice(prod.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-600" />
              Low Stock Alerts
            </h3>
            <Link
              href="/admin/inventory"
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Adjust Stock
            </Link>
          </div>
          {summary.lowStock.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              Stock levels look healthy
            </p>
          ) : (
            <div className="space-y-3">
              {summary.lowStock.slice(0, 5).map(item => (
                <div
                  key={item._id}
                  className="flex items-center justify-between p-3 rounded-xl border border-amber-200/70 bg-amber-50/50"
                >
                  <p className="text-sm font-semibold text-gray-900 truncate pr-3">
                    {item.name}
                  </p>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      (item.stock || 0) === 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.stock || 0} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
