'use client';

import { useState, useEffect, useMemo } from 'react';
import api from '@/lib/api';
import {
  Boxes,
  Search,
  Plus,
  Minus,
  AlertTriangle,
  History,
  CheckCircle2
} from 'lucide-react';

const LOG_STORAGE_KEY = 'ventora_inventory_logs';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'low' | 'out'
  const [qtyMap, setQtyMap] = useState({});
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LOG_STORAGE_KEY) || '[]');
      setLogs(Array.isArray(saved) ? saved : []);
    } catch {
      setLogs([]);
    }

    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data?.products || []);
      } catch (err) {
        console.error('Inventory load error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const appendLog = entry => {
    setLogs(prev => {
      const next = [entry, ...prev].slice(0, 25);
      localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleStockAdjust = async (product, direction) => {
    const deltaInput = Number(qtyMap[product._id] || 1);
    const delta = Math.max(1, deltaInput);
    const currentStock = Number(product.stock) || 0;
    const nextStock =
      direction === 'in'
        ? currentStock + delta
        : Math.max(0, currentStock - delta);

    setMessage('');
    try {
      const token = localStorage.getItem('token');
      await api.put(
        `/products/${product._id}`,
        { stock: nextStock },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );

      setProducts(prev =>
        prev.map(p => (p._id === product._id ? { ...p, stock: nextStock } : p))
      );

      appendLog({
        id: `${Date.now()}-${product._id}`,
        productName: product.name,
        type: direction === 'in' ? 'Stock In' : 'Stock Out',
        change: direction === 'in' ? `+${delta}` : `-${delta}`,
        newStock: nextStock,
        time: new Date().toLocaleString()
      });

      setMessage(`${product.name} stock updated to ${nextStock}.`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update stock.');
    }
  };

  const visibleProducts = useMemo(() => {
    return products.filter(p => {
      const stock = Number(p.stock) || 0;
      const matchesQuery = p.name.toLowerCase().includes(search.toLowerCase());
      if (!matchesQuery) return false;
      if (filter === 'low') return stock > 0 && stock <= 10;
      if (filter === 'out') return stock === 0;
      return true;
    });
  }, [products, search, filter]);

  const stats = useMemo(() => {
    const lowCount = products.filter(
      p => (Number(p.stock) || 0) > 0 && (Number(p.stock) || 0) <= 10
    ).length;
    const outCount = products.filter(p => (Number(p.stock) || 0) === 0).length;
    const totalUnits = products.reduce(
      (sum, p) => sum + (Number(p.stock) || 0),
      0
    );
    return { lowCount, outCount, totalUnits };
  }, [products]);

  return (
    <div className="space-y-6">
      {/* Top Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80">
          <p className="text-xs font-medium text-gray-500">Total Stock Units</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {stats.totalUnits}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80">
          <p className="text-xs font-medium text-amber-700">Low Stock (≤ 10)</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {stats.lowCount}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80">
          <p className="text-xs font-medium text-rose-600">Out of Stock</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">
            {stats.outCount}
          </p>
        </div>
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Search + Filter Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 flex-1">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search product by name..."
            className="w-full bg-transparent text-sm text-gray-800 focus:outline-none"
          />
        </div>

        <div className="inline-flex bg-gray-100 p-1 rounded-xl self-start sm:self-auto">
          {[
            { id: 'all', label: 'All' },
            { id: 'low', label: 'Low Stock' },
            { id: 'out', label: 'Out of Stock' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === tab.id
                  ? 'bg-white text-gray-900 shadow-2xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">Current Stock</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Adjust Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    Loading inventory...
                  </td>
                </tr>
              ) : visibleProducts.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    No matching products found.
                  </td>
                </tr>
              ) : (
                visibleProducts.map(prod => {
                  const stock = Number(prod.stock) || 0;
                  return (
                    <tr key={prod._id} className="hover:bg-gray-50/70">
                      <td className="p-4 font-semibold text-gray-900">
                        {prod.name}
                      </td>
                      <td className="p-4 font-mono font-bold text-gray-800">
                        {stock}
                      </td>
                      <td className="p-4">
                        {stock === 0 ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700">
                            <AlertTriangle size={12} /> Out of Stock
                          </span>
                        ) : stock <= 10 ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                            <AlertTriangle size={12} /> Low Stock
                          </span>
                        ) : (
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <input
                            type="number"
                            min="1"
                            value={qtyMap[prod._id] || 1}
                            onChange={e =>
                              setQtyMap(prev => ({
                                ...prev,
                                [prod._id]: e.target.value
                              }))
                            }
                            className="w-16 px-2.5 py-1.5 border border-gray-300 rounded-lg text-center text-xs font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() => handleStockAdjust(prod, 'in')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                          >
                            <Plus size={14} /> In
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStockAdjust(prod, 'out')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-800 text-white text-xs font-semibold hover:bg-black"
                          >
                            <Minus size={14} /> Out
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Movement Log */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80">
        <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
          <History size={18} className="text-gray-600" /> Recent Stock Log
        </h3>
        {logs.length === 0 ? (
          <p className="text-xs text-gray-500">
            No stock adjustments logged yet.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {logs.slice(0, 8).map(log => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-gray-100 last:border-0"
              >
                <span className="font-semibold text-gray-800">
                  {log.productName}{' '}
                  <span
                    className={
                      log.type === 'Stock In'
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }
                  >
                    ({log.change})
                  </span>
                </span>
                <span className="text-gray-500">
                  New Stock: <strong>{log.newStock}</strong> • {log.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
