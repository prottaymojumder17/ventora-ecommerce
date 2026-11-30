'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import {
  Package,
  User,
  LogOut,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  X,
  Tag,
  Lock,
  Bell,
  Trash2,
  Camera,
  Copy,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { formatPrice } from '@/lib/formatPrice';
import Toast from '@/components/Toast';

const compressAvatarFile = (file, maxSize = 600, quality = 0.72) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = event => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(event.target?.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const getAvatarStorageKey = u =>
  u?._id ? `ventora_avatar_${u._id}` : 'ventora_avatar_default';

const formatCouponCard = coupon => {
  const isPercentage = coupon.discountType === 'percentage';
  const amount = Number(coupon.discountAmount) || 0;
  const minOrder = Number(coupon.minOrderAmount) || 0;

  const discountLabel = isPercentage
    ? `${amount}% OFF`
    : `৳${formatPrice(amount)} OFF`;

  const desc =
    coupon.description ||
    (minOrder > 0
      ? `On all orders above ৳${formatPrice(minOrder)}`
      : 'Applicable on eligible orders');

  return {
    id: coupon._id || coupon.code,
    code: String(coupon.code || '').toUpperCase(),
    discount: discountLabel,
    desc,
    expiry: coupon.expiryDate
      ? new Date(coupon.expiryDate).toLocaleDateString()
      : ''
  };
};

export default function AccountPage() {
  const {
    user,
    setUser,
    logout,
    loading: authLoading,
    refreshUser
  } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');

  // Live Coupons State
  const [coupons, setCoupons] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(false);

  // Toast State
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  // Avatar State
  const [avatarPreview, setAvatarPreview] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Profile Edit States
  const [editMode, setEditMode] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    address: '',
    city: ''
  });
  const [updating, setUpdating] = useState(false);

  // Security States
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  // Newsletter Toggle
  const [newsletter, setNewsletter] = useState(true);

  // Order Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchActiveCoupons = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) setCouponsLoading(true);
      try {
        const now = Date.now();
        let rawList = [];

        try {
          const { data } = await api.get('/coupons/active');
          rawList = Array.isArray(data?.coupons) ? data.coupons : [];
        } catch (err) {
          if (err?.response?.status === 404 && user?.role === 'admin') {
            const token = localStorage.getItem('token');
            const { data } = await api.get('/coupons', {
              headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            rawList = Array.isArray(data?.coupons) ? data.coupons : [];
          } else {
            throw err;
          }
        }

        const validCoupons = rawList.filter(c => {
          if (!c?.code) return false;
          if (c.isActive === false) return false;
          if (c.expiryDate) {
            const expTime = new Date(c.expiryDate).getTime();
            if (!Number.isNaN(expTime) && expTime < now) return false;
          }
          if (
            Number(c.usageLimit) > 0 &&
            Number(c.usedCount || 0) >= Number(c.usageLimit)
          ) {
            return false;
          }
          return true;
        });

        setCoupons(validCoupons.map(formatCouponCard));
      } catch (error) {
        console.error('Failed to fetch coupons:', error);
      } finally {
        if (showSpinner) setCouponsLoading(false);
      }
    },
    [user?.role]
  );

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      let savedAvatar = '';
      try {
        savedAvatar = localStorage.getItem(getAvatarStorageKey(user)) || '';
      } catch {
        savedAvatar = '';
      }

      const resolvedAvatar = user.avatar || savedAvatar || '';
      setAvatarPreview(resolvedAvatar);

      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
        address:
          typeof user.address === 'string'
            ? user.address
            : user.address?.address || user.address?.street || '',
        city:
          typeof user.address === 'object'
            ? user.address?.city || user.address?.district || ''
            : ''
      });
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        const token = localStorage.getItem('token');
        const { data } = await api.get('/orders/myorders', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (data.success) setOrders(data.orders || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchActiveCoupons(activeTab === 'coupons');

    const interval = setInterval(() => {
      fetchActiveCoupons(false);
    }, 15000);

    const handleFocus = () => fetchActiveCoupons(false);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user, activeTab, fetchActiveCoupons]);

  const showNotification = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setShowToast(true);
  };

  const handleAvatarUpload = async e => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      e.target.value = '';
      return showNotification('Please select a valid image file.', 'error');
    }

    setUploadingAvatar(true);
    try {
      const compressedAvatar = await compressAvatarFile(file);
      setAvatarPreview(compressedAvatar);

      try {
        localStorage.setItem(getAvatarStorageKey(user), compressedAvatar);
      } catch {
        // ignore storage quota errors
      }

      setUser?.(prev => (prev ? { ...prev, avatar: compressedAvatar } : prev));

      const token = localStorage.getItem('token');
      const { data } = await api.put(
        '/auth/profile',
        { avatar: compressedAvatar },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const finalAvatar = data?.user?.avatar || compressedAvatar;
      setAvatarPreview(finalAvatar);

      try {
        localStorage.setItem(getAvatarStorageKey(user), finalAvatar);
      } catch {
        // ignore storage quota errors
      }

      if (data?.user) {
        setUser?.(prev => ({ ...prev, ...data.user, avatar: finalAvatar }));
      }

      await refreshUser?.();
      showNotification('Profile photo updated successfully!');
    } catch (error) {
      showNotification(
        error.response?.data?.message || 'Failed to upload profile photo',
        'error'
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleProfileUpdate = async e => {
    e.preventDefault();
    if (profileData.phone && !/^01[3-9]\d{8}$/.test(profileData.phone)) {
      return showNotification(
        'Please enter a valid 11-digit phone number.',
        'error'
      );
    }

    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        name: profileData.name,
        phone: profileData.phone,
        avatar: avatarPreview,
        address: {
          address: profileData.address,
          street: profileData.address,
          city: profileData.city,
          district: profileData.city
        }
      };

      const { data } = await api.put('/auth/profile', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (avatarPreview) {
        try {
          localStorage.setItem(getAvatarStorageKey(user), avatarPreview);
        } catch {
          // ignore
        }
      }

      if (data?.user) {
        setUser?.(prev => ({
          ...prev,
          ...data.user,
          avatar: data.user.avatar || avatarPreview
        }));
      }

      await refreshUser?.();
      setEditMode(false);
      showNotification('Profile updated successfully!');
    } catch (error) {
      showNotification(
        error.response?.data?.message || 'Failed to update profile',
        'error'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handlePasswordChange = e => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      return showNotification('New passwords do not match!', 'error');
    }
    showNotification('Password updated successfully!');
    setPasswords({ current: '', new: '', confirm: '' });
  };

  const handleDeleteAccount = () => {
    if (
      window.confirm(
        'Are you sure you want to delete your account? This action cannot be undone.'
      )
    ) {
      showNotification(
        'Account deletion requested. Support will contact you.',
        'error'
      );
    }
  };

  const handleCopyCoupon = code => {
    navigator.clipboard.writeText(code);
    showNotification('Coupon code copied to clipboard!');
  };

  const getStatusColor = status => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-100 text-green-700';
      case 'Cancelled':
        return 'bg-red-100 text-red-700';
      case 'Shipped':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-orange-100 text-orange-700';
    }
  };

  if (authLoading || !user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background w-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </main>
    );
  }

  const menuItems = [
    { id: 'orders', label: 'My Orders', icon: <Package size={18} /> },
    { id: 'profile', label: 'Profile Details', icon: <User size={18} /> },
    { id: 'coupons', label: 'Coupons & Vouchers', icon: <Tag size={18} /> },
    { id: 'reviews', label: 'My Reviews', icon: <CheckCircle size={18} /> },
    { id: 'security', label: 'Security Settings', icon: <Lock size={18} /> }
  ];

  const displayAddress =
    typeof user.address === 'string'
      ? user.address
      : [
          user.address?.address || user.address?.street,
          user.address?.city || user.address?.district
        ]
          .filter(Boolean)
          .join(', ');

  return (
    <main className="bg-background min-h-screen pb-20 pt-10 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-light text-primary uppercase tracking-widest">
              My Account
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              Manage your orders, profile, and security
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 bg-red-50 px-4 py-2 rounded-lg transition-colors font-medium"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="w-full lg:w-1/4 flex-shrink-0">
            <div className="bg-surface rounded-2xl border border-muted shadow-sm overflow-hidden">
              {/* Avatar Upload */}
              <div className="p-6 bg-gray-50 border-b border-muted flex flex-col items-center text-center">
                <label
                  htmlFor="avatar-upload-input"
                  className="relative group cursor-pointer mb-4 block"
                >
                  <div className="w-24 h-24 bg-primary text-white rounded-full flex items-center justify-center text-3xl font-bold uppercase overflow-hidden border border-gray-200">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      user.name?.charAt(0) || 'U'
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={20} className="text-white mb-1" />
                    <span className="text-[10px] text-white">
                      {uploadingAvatar ? 'Saving...' : 'Upload'}
                    </span>
                  </div>
                  <input
                    id="avatar-upload-input"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>
                <h3 className="font-semibold text-primary text-lg">
                  {user.name}
                </h3>
                <p className="text-xs text-gray-500 mb-2">{user.email}</p>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${user.role === 'admin' ? 'bg-accent text-white' : 'bg-gray-200 text-gray-600'}`}
                >
                  {user.role}
                </span>
              </div>

              {/* Navigation Menu */}
              <div className="p-2 space-y-1">
                {menuItems.map(item => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl transition-all duration-200 font-medium ${
                        isActive
                          ? 'bg-[#a93226] text-white shadow-xs'
                          : 'text-gray-600 hover:bg-[#a93226] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        {item.icon} {item.label}
                      </span>
                      <ChevronRight size={16} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="w-full lg:w-3/4">
            <div className="bg-surface rounded-2xl border border-muted shadow-sm p-6 md:p-10 min-h-[600px]">
              {/* 1. Orders Tab */}
              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-xl font-semibold text-primary mb-6 flex items-center gap-2 border-b border-muted pb-4">
                    <Package className="text-accent" /> Order History
                  </h2>

                  {loading ? (
                    <div className="flex justify-center py-10">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="text-center py-20 bg-background rounded-xl border border-dashed border-gray-300">
                      <p className="text-gray-500 mb-4">
                        You haven&apos;t placed any orders yet.
                      </p>
                      <Link
                        href="/shop"
                        className="bg-primary text-white px-6 py-2 rounded font-medium text-sm hover:bg-black transition-colors inline-block"
                      >
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map(order => (
                        <div
                          key={order._id}
                          className="border border-muted rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <div className="bg-gray-50 p-4 border-b border-muted flex flex-wrap justify-between items-center gap-4">
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Order ID
                              </p>
                              <p className="font-mono text-sm font-bold text-primary">
                                #{order._id.slice(-8).toUpperCase()}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Date
                              </p>
                              <p className="text-sm font-medium text-primary">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                                Total
                              </p>
                              <p className="text-sm font-bold text-primary">
                                ৳{formatPrice(order.totalPrice)}
                              </p>
                            </div>
                            <div>
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}
                              >
                                {order.status}
                              </span>
                            </div>
                          </div>
                          <div className="p-4 space-y-3">
                            {order.orderItems.slice(0, 1).map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-4"
                              >
                                <div className="w-12 h-14 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-grow">
                                  <p className="font-medium text-primary text-sm line-clamp-1">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    Qty: {item.quantity}
                                  </p>
                                </div>
                                <p className="font-semibold text-primary text-sm">
                                  ৳{formatPrice(item.price * item.quantity)}
                                </p>
                              </div>
                            ))}
                            {order.orderItems.length > 1 && (
                              <p className="text-xs text-gray-500 text-center pt-2">
                                +{order.orderItems.length - 1} more items
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 2. Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <div className="flex justify-between items-center mb-6 border-b border-muted pb-4">
                    <h2 className="text-xl font-semibold text-primary flex items-center gap-2">
                      <User className="text-accent" /> Profile Details
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditMode(!editMode)}
                      className="text-sm text-accent font-medium hover:underline"
                    >
                      {editMode ? 'Cancel Edit' : 'Edit Profile'}
                    </button>
                  </div>

                  {editMode ? (
                    <form onSubmit={handleProfileUpdate} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={profileData.name}
                            onChange={e =>
                              setProfileData({
                                ...profileData,
                                name: e.target.value
                              })
                            }
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent bg-background"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Phone Number
                          </label>
                          <input
                            type="text"
                            value={profileData.phone}
                            onChange={e =>
                              setProfileData({
                                ...profileData,
                                phone: e.target.value
                              })
                            }
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent bg-background"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Default Delivery Address
                          </label>
                          <textarea
                            rows="2"
                            value={profileData.address}
                            onChange={e =>
                              setProfileData({
                                ...profileData,
                                address: e.target.value
                              })
                            }
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent bg-background"
                          ></textarea>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            City
                          </label>
                          <input
                            type="text"
                            value={profileData.city}
                            onChange={e =>
                              setProfileData({
                                ...profileData,
                                city: e.target.value
                              })
                            }
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent bg-background"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={updating}
                        className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-black transition-colors disabled:opacity-50"
                      >
                        {updating ? 'Saving...' : 'Save Changes'}
                      </button>
                    </form>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-background p-5 rounded-xl border border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <User size={14} /> Full Name
                        </p>
                        <p className="font-medium text-primary text-lg">
                          {user.name}
                        </p>
                      </div>
                      <div className="bg-background p-5 rounded-xl border border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <Mail size={14} /> Email Address
                        </p>
                        <p className="font-medium text-primary text-lg">
                          {user.email}
                        </p>
                        <span className="text-[10px] text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded mt-2 inline-block">
                          Verified
                        </span>
                      </div>
                      <div className="bg-background p-5 rounded-xl border border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <Phone size={14} /> Phone Number
                        </p>
                        <p className="font-medium text-primary text-lg">
                          {user.phone || 'Not provided'}
                        </p>
                      </div>
                      <div className="bg-background p-5 rounded-xl border border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <MapPin size={14} /> Default Address
                        </p>
                        <p className="font-medium text-primary">
                          {displayAddress || 'Not provided'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Newsletter Toggle */}
                  <div className="mt-8 border-t border-muted pt-6">
                    <div className="flex items-center justify-between bg-background p-4 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-3">
                        <Bell size={20} className="text-accent" />
                        <div>
                          <p className="font-medium text-primary">
                            Newsletter & Offers
                          </p>
                          <p className="text-xs text-gray-500">
                            Receive updates on new collections and sales.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNewsletter(!newsletter);
                          showNotification(
                            `Newsletter ${!newsletter ? 'subscribed' : 'unsubscribed'}!`
                          );
                        }}
                        className={`w-12 h-6 rounded-full transition-colors relative ${newsletter ? 'bg-green-500' : 'bg-gray-300'}`}
                      >
                        <span
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${newsletter ? 'left-7' : 'left-1'}`}
                        ></span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Coupons Tab (Live from Admin) */}
              {activeTab === 'coupons' && (
                <div>
                  <div className="flex items-center justify-between gap-4 mb-6 border-b border-muted pb-4">
                    <h2 className="text-xl font-semibold text-primary flex items-center gap-2">
                      <Tag className="text-accent" /> Coupons & Vouchers
                    </h2>
                    <button
                      type="button"
                      onClick={() => fetchActiveCoupons(true)}
                      disabled={couponsLoading}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-primary px-3 py-1.5 rounded-lg border border-gray-200 bg-background transition-colors disabled:opacity-50"
                    >
                      <RefreshCw
                        size={13}
                        className={couponsLoading ? 'animate-spin' : ''}
                      />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {couponsLoading ? (
                    <div className="flex justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                    </div>
                  ) : coupons.length === 0 ? (
                    <div className="text-center py-16 bg-background rounded-xl border border-dashed border-gray-300">
                      <p className="text-gray-500 text-sm">
                        No active coupons available right now.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {coupons.map(coupon => (
                        <div
                          key={coupon.id}
                          className="border border-dashed border-accent bg-accent/5 rounded-xl p-6 relative overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 bg-accent text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                            AVAILABLE
                          </div>
                          <h3 className="text-2xl font-bold text-accent mb-1">
                            {coupon.discount}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {coupon.desc}
                          </p>
                          {coupon.expiry && (
                            <p className="text-xs text-gray-400 mb-4">
                              Expires: {coupon.expiry}
                            </p>
                          )}
                          <div className="flex items-center justify-between border-t border-accent/20 pt-4">
                            <div>
                              <p className="text-xs text-gray-500">Code:</p>
                              <p className="font-mono font-bold text-primary">
                                {coupon.code}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyCoupon(coupon.code)}
                              className="bg-white border border-accent text-accent px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent hover:text-white transition-colors flex items-center gap-2"
                            >
                              <Copy size={14} /> Copy
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 4. Reviews Tab */}
              {activeTab === 'reviews' && (
                <div>
                  <h2 className="text-xl font-semibold text-primary mb-6 flex items-center gap-2 border-b border-muted pb-4">
                    <CheckCircle className="text-accent" /> My Reviews
                  </h2>
                  <div className="text-center py-20 bg-background rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500 mb-4">
                      You haven&apos;t reviewed any products yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-accent font-medium hover:underline"
                    >
                      View Delivered Orders to Review
                    </button>
                  </div>
                </div>
              )}

              {/* 5. Security Tab */}
              {activeTab === 'security' && (
                <div>
                  <h2 className="text-xl font-semibold text-primary mb-6 flex items-center gap-2 border-b border-muted pb-4">
                    <Lock className="text-accent" /> Security Settings
                  </h2>

                  <form
                    onSubmit={handlePasswordChange}
                    className="space-y-6 max-w-md mb-12"
                  >
                    <h3 className="font-medium text-primary">
                      Change Password
                    </h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwords.current}
                        onChange={e =>
                          setPasswords({
                            ...passwords,
                            current: e.target.value
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-accent bg-background"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwords.new}
                        onChange={e =>
                          setPasswords({ ...passwords, new: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-accent bg-background"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwords.confirm}
                        onChange={e =>
                          setPasswords({
                            ...passwords,
                            confirm: e.target.value
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-accent bg-background"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-black transition-colors"
                    >
                      Update Password
                    </button>
                  </form>

                  <div className="border-t border-red-100 pt-8">
                    <h3 className="font-medium text-red-500 mb-2">
                      Danger Zone
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">
                      Once you delete your account, there is no going back.
                      Please be certain.
                    </p>
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="border border-red-500 text-red-500 px-6 py-2 rounded-lg font-medium hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <Trash2 size={16} /> Delete Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-muted bg-gray-50">
              <div>
                <h3 className="text-xl font-bold text-primary">
                  Order Details
                </h3>
                <p className="text-sm text-gray-500 font-mono mt-1">
                  #{selectedOrder._id.slice(-8).toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-gray-500 hover:text-primary"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-primary mb-4">
                  Order Status
                </h4>
                <div className="flex items-center justify-between relative">
                  <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10 rounded"></div>
                  {['Pending', 'Processing', 'Shipped', 'Delivered'].map(
                    (step, idx) => {
                      const isActive =
                        [
                          'Pending',
                          'Processing',
                          'Shipped',
                          'Delivered'
                        ].indexOf(selectedOrder.status) >= idx;
                      return (
                        <div
                          key={step}
                          className="flex flex-col items-center gap-2 bg-surface px-2"
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}`}
                          >
                            {idx + 1}
                          </div>
                          <span className="text-xs font-medium text-gray-600">
                            {step}
                          </span>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="border-t border-muted pt-4 space-y-3">
                {selectedOrder.orderItems?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-14 object-cover rounded bg-gray-100"
                        />
                      )}
                      <div>
                        <p className="font-medium text-primary">{item.name}</p>
                        <p className="text-xs text-gray-500">
                          Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold text-primary">
                      ৳{formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-muted pt-4 flex justify-between items-center">
                <span className="font-semibold text-primary">Total Amount</span>
                <span className="text-lg font-bold text-primary">
                  ৳{formatPrice(selectedOrder.totalPrice)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <Toast
          message={toastMsg}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </main>
  );
}
