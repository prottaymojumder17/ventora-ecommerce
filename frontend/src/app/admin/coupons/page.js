'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { formatPrice } from '@/lib/formatPrice';
import { Plus, Trash2, Tag, Calendar, Flame } from 'lucide-react';
import Toast from '@/components/Toast';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [flashSale, setFlashSale] = useState({
    active: false,
    title: 'Weekend Flash Sale — Up to 25% Off'
  });

  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage',
    discountAmount: '',
    minOrderAmount: '',
    usageLimit: '',
    expiryDate: ''
  });

  const fetchCoupons = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await api.get('/coupons', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) setCoupons(data.coupons || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
    try {
      const savedFlash = JSON.parse(
        localStorage.getItem('ventora_flash_sale_v1') || 'null'
      );
      if (savedFlash) setFlashSale(savedFlash);
    } catch {
      // ignore storage error
    }
  }, []);

  const toggleFlashSale = () => {
    const next = { ...flashSale, active: !flashSale.active };
    setFlashSale(next);
    localStorage.setItem('ventora_flash_sale_v1', JSON.stringify(next));
    setToastMsg(next.active ? 'Flash sale activated' : 'Flash sale paused');
    setShowToast(true);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await api.post(
        '/coupons',
        {
          ...formData,
          discountAmount: Number(formData.discountAmount),
          minOrderAmount: Number(formData.minOrderAmount) || 0,
          usageLimit: Number(formData.usageLimit) || 0
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setToastMsg('Coupon created successfully!');
      setShowToast(true);
      setFormData({
        code: '',
        discountType: 'percentage',
        discountAmount: '',
        minOrderAmount: '',
        usageLimit: '',
        expiryDate: ''
      });
      fetchCoupons();
    } catch (error) {
      setToastMsg(error.response?.data?.message || 'Failed to create coupon');
      setShowToast(true);
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/coupons/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setToastMsg('Coupon deleted');
      setShowToast(true);
      fetchCoupons();
    } catch (error) {
      setToastMsg('Failed to delete coupon');
      setShowToast(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Flash Sale Banner Control */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-50 text-red-600">
            <Flame size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Flash Campaign Bar
            </h2>
            <p className="text-xs text-gray-500">{flashSale.title}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleFlashSale}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            flashSale.active
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          {flashSale.active ? 'Campaign Active' : 'Enable Flash Sale'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Coupon */}
        <div className="lg:col-span-1 bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 h-fit">
          <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Plus size={18} /> Create Coupon
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Coupon Code *
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={e =>
                  setFormData({
                    ...formData,
                    code: e.target.value.toUpperCase()
                  })
                }
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm font-mono uppercase"
                placeholder="e.g. VENTORA15"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Discount Type
                </label>
                <select
                  value={formData.discountType}
                  onChange={e =>
                    setFormData({ ...formData, discountType: e.target.value })
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (৳)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Amount *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.discountAmount}
                  onChange={e =>
                    setFormData({ ...formData, discountAmount: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                  placeholder="15"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Min Order (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.minOrderAmount}
                  onChange={e =>
                    setFormData({ ...formData, minOrderAmount: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                  placeholder="1000"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Usage Limit
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.usageLimit}
                  onChange={e =>
                    setFormData({ ...formData, usageLimit: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                  placeholder="100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Expiry Date *
              </label>
              <input
                type="date"
                required
                value={formData.expiryDate}
                onChange={e =>
                  setFormData({ ...formData, expiryDate: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gray-900 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-black transition-colors"
            >
              Create Coupon
            </button>
          </form>
        </div>

        {/* Coupons List */}
        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-200/80">
              Loading coupons...
            </div>
          ) : coupons.length === 0 ? (
            <div className="p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-200/80">
              No active coupons yet.
            </div>
          ) : (
            coupons.map(coupon => {
              const isExpired =
                coupon.expiryDate && new Date(coupon.expiryDate) < new Date();
              return (
                <div
                  key={coupon._id}
                  className="bg-white p-5 rounded-2xl border border-gray-200/80 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center shrink-0">
                      <Tag size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold font-mono text-gray-900">
                          {coupon.code}
                        </h3>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isExpired
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {isExpired ? 'EXPIRED' : 'ACTIVE'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-700 mt-0.5">
                        {coupon.discountType === 'percentage'
                          ? `${coupon.discountAmount}% OFF`
                          : `৳${formatPrice(coupon.discountAmount)} OFF`}
                        {coupon.minOrderAmount > 0 &&
                          ` • Min ৳${formatPrice(coupon.minOrderAmount)}`}
                        {coupon.usageLimit > 0 &&
                          ` • Limit: ${coupon.usageLimit}`}
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                        <Calendar size={12} /> Expires:{' '}
                        {coupon.expiryDate
                          ? new Date(coupon.expiryDate).toLocaleDateString()
                          : '—'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(coupon._id)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}
