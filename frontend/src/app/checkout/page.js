'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import {
  ShieldCheck,
  ArrowLeft,
  Truck,
  CreditCard,
  Banknote,
  Smartphone,
  Tag,
  X,
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import { formatPrice } from '@/lib/formatPrice';

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shippingZone, setShippingZone] = useState('inside');

  // Discount / Coupon states
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    district: '',
    thana: '',
    street: '',
    paymentMethod: 'Cash on Delivery'
  });

  // Helper function to show errors and auto-hide after 4 seconds
  const showError = msg => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  // Calculate discount amount
  const discountAmount = appliedCoupon
    ? appliedCoupon.type === 'percent'
      ? Math.round((cartTotal * appliedCoupon.value) / 100)
      : Math.min(appliedCoupon.value, cartTotal)
    : 0;

  const discountedSubtotal = Math.max(0, cartTotal - discountAmount);
  const baseShipping = shippingZone === 'inside' ? 80 : 150;
  const isFreeShipping = discountedSubtotal > 3000;
  const shippingPrice = isFreeShipping ? 0 : baseShipping;
  const finalTotal = discountedSubtotal + shippingPrice;

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  // Apply Discount / Promo Code
  const handleApplyCoupon = async e => {
    if (e) e.preventDefault();
    setCouponError('');

    if (!couponInput.trim()) {
      return setCouponError('Please enter a coupon code');
    }

    setCouponLoading(true);
    try {
      const { data } = await api.post('/coupons/verify', {
        code: couponInput,
        cartTotal: cartTotal
      });

      if (data.success) {
        setAppliedCoupon({
          code: data.coupon.code,
          type: data.coupon.discountType === 'percentage' ? 'percent' : 'fixed',
          value: data.coupon.discountAmount,
          label:
            data.coupon.discountType === 'percentage'
              ? `${data.coupon.discountAmount}% OFF`
              : `৳${data.coupon.discountAmount} OFF`
        });
        setCouponInput('');
      }
    } catch (error) {
      setCouponError(error.response?.data?.message || 'Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  const handlePlaceOrder = async e => {
    if (e) e.preventDefault();
    setErrorMsg('');

    // Validation checks with clear messages
    if (!formData.fullName.trim() || formData.fullName.trim().length < 3) {
      return showError(
        'Please enter a valid full name (at least 3 characters).'
      );
    }
    if (!/^01[3-9]\d{8}$/.test(formData.phone)) {
      return showError(
        'Please enter a valid 11-digit BD phone number (e.g. 01712345678).'
      );
    }
    if (!formData.district.trim()) {
      return showError('Please enter your district.');
    }
    if (!formData.thana.trim()) {
      return showError('Please enter your thana/upazila.');
    }
    if (!formData.street.trim()) {
      return showError('Please enter your street/house address.');
    }

    const token = localStorage.getItem('token');
    if (!user || !token) {
      showError(
        'You must be logged in to place an order. Redirecting to login...'
      );
      setTimeout(() => router.push('/login'), 2000);
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        orderItems: cartItems.map(item => ({
          name: item.name,
          quantity: item.quantity,
          image: item.images?.[0] || '',
          price: item.price,
          size: item.size,
          color: item.color,
          product: item._id
        })),
        shippingAddress: {
          fullName: formData.fullName,
          phone: formData.phone,
          address: formData.street,
          city: formData.district,
          postalCode: formData.thana
        },
        paymentMethod: formData.paymentMethod,
        couponCode: appliedCoupon?.code || null,
        itemsPrice: cartTotal,
        shippingPrice: shippingPrice,
        discount: discountAmount,
        totalPrice: finalTotal
      };

      // Send data to backend
      const { data } = await api.post('/orders', orderData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (data.success) {
        localStorage.setItem('lastOrder', JSON.stringify(data.order));
        clearCart();
        router.push('/order-success');
      }
    } catch (error) {
      console.error('Order Error:', error);
      showError(
        error.response?.data?.message ||
          'Failed to place order. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background flex-col w-full">
        <h2 className="text-2xl text-gray-500 mb-6">Your cart is empty.</h2>
        <Link
          href="/shop"
          className="bg-primary text-white px-8 py-3 rounded-lg font-medium hover:bg-black uppercase"
        >
          Go to Shop
        </Link>
      </main>
    );
  }

  return (
    <main className="bg-background min-h-screen pb-20 pt-10 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <Link
          href="/cart"
          className="text-sm text-gray-500 hover:text-primary flex items-center gap-2 mb-6"
        >
          <ArrowLeft size={16} /> Return to Cart
        </Link>

        <h1 className="text-3xl font-light text-primary mb-8 uppercase tracking-widest">
          Checkout
        </h1>

        {/* Error Toast Notification */}
        {errorMsg && (
          <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white px-6 py-3 rounded-xl shadow-2xl font-medium animate-slide-up">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-grow space-y-6">
            <form onSubmit={handlePlaceOrder}>
              {/* Delivery Address */}
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-sm mb-6">
                <h2 className="text-lg font-semibold text-primary mb-4">
                  Delivery address
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full name
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mobile number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      maxLength={11}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                      placeholder="01XXXXXXXXX"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        District
                      </label>
                      <input
                        type="text"
                        name="district"
                        value={formData.district}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                        placeholder="e.g. Dhaka"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Thana / Upazila
                      </label>
                      <input
                        type="text"
                        name="thana"
                        value={formData.thana}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                        placeholder="e.g. Gulshan"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Street / House
                    </label>
                    <textarea
                      name="street"
                      value={formData.street}
                      onChange={handleChange}
                      required
                      rows="2"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                      placeholder="House no, Road no..."
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Delivery Zone */}
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-sm mb-6">
                <h2 className="text-lg font-semibold text-primary mb-4 flex items-center gap-2">
                  <Truck size={20} className="text-accent" /> Shipping Zone
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label
                    className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${shippingZone === 'inside' ? 'border-accent bg-accent/5' : 'border-gray-200 hover:border-accent'}`}
                  >
                    <input
                      type="radio"
                      name="shippingZone"
                      value="inside"
                      checked={shippingZone === 'inside'}
                      onChange={() => setShippingZone('inside')}
                      className="w-4 h-4 text-accent focus:ring-accent"
                    />
                    <div>
                      <span className="font-medium text-primary block">
                        Inside Dhaka
                      </span>
                      <span className="text-xs text-gray-500">
                        Delivery within 1-2 days (৳80)
                      </span>
                    </div>
                  </label>
                  <label
                    className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${shippingZone === 'outside' ? 'border-accent bg-accent/5' : 'border-gray-200 hover:border-accent'}`}
                  >
                    <input
                      type="radio"
                      name="shippingZone"
                      value="outside"
                      checked={shippingZone === 'outside'}
                      onChange={() => setShippingZone('outside')}
                      className="w-4 h-4 text-accent focus:ring-accent"
                    />
                    <div>
                      <span className="font-medium text-primary block">
                        Outside Dhaka
                      </span>
                      <span className="text-xs text-gray-500">
                        Delivery within 3-5 days (৳150)
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-sm">
                <h2 className="text-lg font-semibold text-primary mb-4">
                  Payment
                </h2>
                <div className="space-y-3">
                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${formData.paymentMethod === 'Cash on Delivery' ? 'border-accent bg-accent/5' : 'border-gray-200 hover:border-accent'}`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Cash on Delivery"
                        checked={formData.paymentMethod === 'Cash on Delivery'}
                        onChange={handleChange}
                        className="w-4 h-4 text-accent focus:ring-accent"
                      />
                      <span className="font-medium text-primary flex items-center gap-2">
                        <Banknote size={18} /> Cash on delivery
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      Pay when your order arrives
                    </span>
                  </label>
                  <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 opacity-60 cursor-not-allowed">
                    <div className="flex items-center gap-3">
                      <input type="radio" disabled className="w-4 h-4" />
                      <span className="font-medium text-primary flex items-center gap-2">
                        <Smartphone size={18} /> bKash
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      Gateway integration pending
                    </span>
                  </label>
                  <label className="flex items-center justify-between p-4 rounded-xl border border-gray-200 opacity-60 cursor-not-allowed">
                    <div className="flex items-center gap-3">
                      <input type="radio" disabled className="w-4 h-4" />
                      <span className="font-medium text-primary flex items-center gap-2">
                        <CreditCard size={18} /> Card (Stripe / SSLCommerz)
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      Gateway integration pending
                    </span>
                  </label>
                </div>
              </div>
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="w-full lg:w-[400px] flex-shrink-0">
            <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-sm sticky top-24">
              <h2 className="text-lg font-semibold text-primary mb-4">
                Order summary
              </h2>

              <div className="space-y-3 mb-5 max-h-[250px] overflow-y-auto pr-2">
                {cartItems.map(item => (
                  <div
                    key={`${item._id}-${item.size}-${item.color}`}
                    className="flex justify-between items-center text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-14 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                        <img
                          src={item.images?.[0]}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-primary truncate max-w-[150px]">
                          {item.name}{' '}
                          <span className="text-gray-400">
                            × {item.quantity}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span className="font-medium">
                      ৳{formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Discount / Promo Code Section */}
              <div className="border-t border-gray-100 pt-4 mb-4">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5">
                  <Tag size={13} className="text-accent" /> Discount / Promo
                  Code
                </label>

                {!appliedCoupon ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={e => {
                        setCouponInput(e.target.value);
                        setCouponError('');
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyCoupon();
                        }
                      }}
                      placeholder="Enter code (e.g. VENTORA10)"
                      className="flex-1 px-3.5 py-2 text-sm border border-gray-300 rounded-lg uppercase placeholder:normal-case focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading}
                      className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-black transition-colors disabled:opacity-50"
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-green-50 border border-green-200 text-green-700 px-3.5 py-2.5 rounded-lg text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        size={16}
                        className="text-green-600 shrink-0"
                      />
                      <div>
                        <span className="font-bold">{appliedCoupon.code}</span>
                        <span className="text-xs text-green-600 ml-1.5">
                          ({appliedCoupon.label})
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      aria-label="Remove promo code"
                      className="text-green-700 hover:text-red-600 transition-colors p-1"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}

                {couponError && (
                  <p className="text-xs text-red-600 mt-1.5">{couponError}</p>
                )}
              </div>

              <div className="space-y-2 text-sm border-t border-gray-100 pt-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>৳{formatPrice(cartTotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-৳{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>
                    {shippingPrice === 0
                      ? 'Free'
                      : `৳${formatPrice(shippingPrice)}`}
                  </span>
                </div>

                <div className="flex justify-between font-bold text-primary text-lg border-t border-gray-100 pt-3 mt-3">
                  <span>Total</span>
                  <span className="text-green-600">
                    ৳{formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 mt-6"
              >
                {loading ? 'Processing...' : 'Place order'}
              </button>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-gray-500">
                <ShieldCheck size={14} className="text-green-600" /> Demo mode —
                no real payment will be charged
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
