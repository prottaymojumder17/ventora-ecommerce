'use client';

import { useState, useEffect, useMemo } from 'react';
import api from '@/lib/api';
import { formatPrice } from '@/lib/formatPrice';
import {
  Search,
  Eye,
  X,
  Package,
  Printer,
  Truck,
  FileText
} from 'lucide-react';
import Toast from '@/components/Toast';

const META_KEY = 'ventora_order_meta_v1';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderMeta, setOrderMeta] = useState({});
  const [trackingInput, setTrackingInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await api.get('/orders/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) setOrders(data.orders || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    try {
      const saved = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      setOrderMeta(saved);
    } catch {
      // ignore storage error
    }
  }, []);

  useEffect(() => {
    if (selectedOrder) {
      const m = orderMeta[selectedOrder._id] || {};
      setTrackingInput(m.trackingNumber || '');
      setNoteInput(m.internalNote || '');
    }
  }, [selectedOrder, orderMeta]);

  const saveOrderMeta = orderId => {
    const next = {
      ...orderMeta,
      [orderId]: {
        trackingNumber: trackingInput.trim(),
        internalNote: noteInput.trim()
      }
    };
    setOrderMeta(next);
    localStorage.setItem(META_KEY, JSON.stringify(next));
    setToastMsg('Tracking number & order note saved');
    setShowToast(true);
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await api.put(
        `/orders/${orderId}/status`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setToastMsg(`Order status updated to ${newStatus}`);
      setShowToast(true);
      fetchOrders();

      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error) {
      setToastMsg('Failed to update status');
      setShowToast(true);
    }
  };

  const getStatusColor = status => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Cancelled':
      case 'Returned':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Shipped':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Processing':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-amber-50 text-amber-800 border-amber-200';
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        (order._id || '').toLowerCase().includes(q) ||
        (order.shippingAddress?.fullName || '').toLowerCase().includes(q) ||
        (order.shippingAddress?.phone || '').includes(searchTerm);

      const matchesStatus =
        statusFilter === 'All' || (order.status || 'Pending') === statusFilter;

      const matchesDate =
        !dateFilter ||
        (order.createdAt &&
          new Date(order.createdAt).toISOString().slice(0, 10) === dateFilter);

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, searchTerm, statusFilter, dateFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Orders & Fulfillment
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Track orders, update delivery status, print invoices & manage notes
          </p>
        </div>
        <div className="text-xs font-semibold bg-white border border-gray-200/80 px-3.5 py-2 rounded-xl text-gray-700">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200/70">
          <Search size={18} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search by Order ID, customer name, or phone..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-transparent text-sm text-gray-800 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white"
          >
            {[
              'All',
              'Pending',
              'Processing',
              'Shipped',
              'Delivered',
              'Cancelled',
              'Returned'
            ].map(st => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <input
            type="date"
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                <th className="p-4 font-semibold">Order ID</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Total</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr
                    key={order._id}
                    className="hover:bg-gray-50/80 transition-colors"
                  >
                    <td className="p-4 font-mono text-xs font-bold text-gray-800">
                      #{order._id?.slice(-8).toUpperCase()}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-gray-900">
                        {order.shippingAddress?.fullName || 'Customer'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.shippingAddress?.phone || ''}
                      </p>
                    </td>
                    <td className="p-4 text-gray-600 text-xs sm:text-sm">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="p-4 font-bold text-gray-900">
                      ৳{formatPrice(order.totalPrice)}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status || 'Pending')}`}
                      >
                        {order.status || 'Pending'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View Order & Invoice"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-5 sm:p-6 border-b border-gray-100 bg-gray-50">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Order & Packing Slip
                </h3>
                <p className="text-xs text-gray-500 font-mono mt-0.5">
                  #{selectedOrder._id?.toUpperCase()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-100"
                >
                  <Printer size={14} /> Print
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 text-gray-500 hover:text-gray-900 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-sm">
              {/* Status Update */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/70">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-3 flex items-center gap-2">
                  <Package size={15} /> Order Status
                </h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Pending',
                    'Processing',
                    'Shipped',
                    'Delivered',
                    'Cancelled',
                    'Returned'
                  ].map(status => (
                    <button
                      key={status}
                      type="button"
                      onClick={() =>
                        handleStatusUpdate(selectedOrder._id, status)
                      }
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        selectedOrder.status === status
                          ? getStatusColor(status)
                          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tracking & Note */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200/70">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
                    <Truck size={13} /> Courier Tracking ID
                  </label>
                  <input
                    type="text"
                    value={trackingInput}
                    onChange={e => setTrackingInput(e.target.value)}
                    placeholder="e.g. PTH-102938"
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
                    <FileText size={13} /> Internal Note
                  </label>
                  <input
                    type="text"
                    value={noteInput}
                    onChange={e => setNoteInput(e.target.value)}
                    placeholder="Delivery instructions or note..."
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => saveOrderMeta(selectedOrder._id)}
                    className="px-4 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-semibold hover:bg-black"
                  >
                    Save Tracking & Note
                  </button>
                </div>
              </div>

              {/* Customer & Payment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-gray-200/80 space-y-1 text-xs text-gray-600">
                  <h4 className="text-xs font-bold uppercase text-gray-900 mb-2">
                    Shipping Address
                  </h4>
                  <p className="font-semibold text-gray-900 text-sm">
                    {selectedOrder.shippingAddress?.fullName}
                  </p>
                  <p>{selectedOrder.shippingAddress?.phone}</p>
                  <p>{selectedOrder.shippingAddress?.address}</p>
                  <p>
                    {selectedOrder.shippingAddress?.city}{' '}
                    {selectedOrder.shippingAddress?.postalCode}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-gray-200/80 space-y-2 text-xs text-gray-600">
                  <h4 className="text-xs font-bold uppercase text-gray-900 mb-2">
                    Summary
                  </h4>
                  <div className="flex justify-between">
                    <span>Payment:</span>
                    <span className="font-semibold text-gray-900">
                      {selectedOrder.paymentMethod || 'COD'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Items:</span>
                    <span>৳{formatPrice(selectedOrder.itemsPrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>৳{formatPrice(selectedOrder.shippingPrice)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-900 text-sm border-t border-gray-100 pt-2">
                    <span>Total:</span>
                    <span>৳{formatPrice(selectedOrder.totalPrice)}</span>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase text-gray-900">
                  Ordered Items
                </h4>
                {(selectedOrder.orderItems || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-xl border border-gray-200/80"
                  >
                    <div className="w-12 h-14 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.size ? `Size: ${item.size} • ` : ''}
                        {item.color ? `Color: ${item.color} • ` : ''}
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="font-bold text-gray-900 shrink-0">
                      ৳{formatPrice((item.price || 0) * (item.quantity || 1))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}
