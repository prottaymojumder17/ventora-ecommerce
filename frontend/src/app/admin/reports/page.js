'use client';

import { useEffect, useMemo, useState } from 'react';
import api from '@/lib/api';
import { formatPrice } from '@/lib/formatPrice';
import { BarChart3, Download, FileSpreadsheet } from 'lucide-react';

export default function AdminReportsPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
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
        console.error('Report load error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, []);

  const reportStats = useMemo(() => {
    const activeOrders = orders.filter(o => o.status !== 'Cancelled');
    const grossSales = activeOrders.reduce(
      (sum, o) => sum + (Number(o.totalPrice) || 0),
      0
    );
    const totalShipping = activeOrders.reduce(
      (sum, o) => sum + (Number(o.shippingPrice) || 0),
      0
    );
    const totalDiscount = activeOrders.reduce(
      (sum, o) => sum + (Number(o.discount) || 0),
      0
    );
    const estimatedTax = Math.round(grossSales * 0.05);
    const estimatedNetProfit = Math.max(
      0,
      Math.round(grossSales * 0.3) - estimatedTax
    );
    const totalStockUnits = products.reduce(
      (sum, p) => sum + (Number(p.stock) || 0),
      0
    );

    return {
      grossSales,
      totalShipping,
      totalDiscount,
      estimatedTax,
      estimatedNetProfit,
      totalStockUnits,
      ordersCount: activeOrders.length,
      customersCount: users.length
    };
  }, [orders, products, users]);

  const exportOrdersCsv = () => {
    const rows = [
      [
        'Order ID',
        'Customer',
        'Phone',
        'Payment Method',
        'Status',
        'Total (BDT)',
        'Date'
      ],
      ...orders.map(o => [
        o._id || '',
        o.shippingAddress?.fullName || '',
        o.shippingAddress?.phone || '',
        o.paymentMethod || '',
        o.status || 'Pending',
        Number(o.totalPrice) || 0,
        o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : ''
      ])
    ];

    const csvContent = rows
      .map(row =>
        row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `ventora-sales-report-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-900 border-t-transparent" />
      </div>
    );
  }

  const summaryRows = [
    {
      label: 'Sales Report (Active Orders)',
      value: `৳${formatPrice(reportStats.grossSales)}`,
      meta: `${reportStats.ordersCount} completed/active orders`
    },
    {
      label: 'Profit / Loss Summary (Est.)',
      value: `৳${formatPrice(reportStats.estimatedNetProfit)}`,
      meta: `After ৳${formatPrice(reportStats.totalDiscount)} discounts & est. tax`
    },
    {
      label: 'Tax / VAT Estimate (5%)',
      value: `৳${formatPrice(reportStats.estimatedTax)}`,
      meta: 'Calculated on gross order volume'
    },
    {
      label: 'Stock Report',
      value: `${reportStats.totalStockUnits} units`,
      meta: `Across ${products.length} catalog products`
    },
    {
      label: 'Customer Report',
      value: `${reportStats.customersCount} users`,
      meta: 'Registered accounts in system'
    },
    {
      label: 'Shipping Collected',
      value: `৳${formatPrice(reportStats.totalShipping)}`,
      meta: 'Delivery charges across zones'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header + Export */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <BarChart3 size={20} />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              Reports & Financial Analytics
            </h2>
            <p className="text-xs text-gray-500">
              Sales, profit/loss, tax, inventory, and customer summaries
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportOrdersCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 text-white text-xs sm:text-sm font-semibold hover:bg-black transition-colors self-start sm:self-auto"
        >
          <Download size={16} /> Export Orders CSV
        </button>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        {summaryRows.map(item => (
          <div
            key={item.label}
            className="bg-white p-5 rounded-2xl border border-gray-200/80 flex flex-col justify-between gap-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500">
                {item.label}
              </span>
              <FileSpreadsheet size={16} className="text-gray-400" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-gray-900">
              {item.value}
            </p>
            <p className="text-xs text-gray-500">{item.meta}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
