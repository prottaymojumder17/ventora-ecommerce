'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register } = useAuth();

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(
        formData.name,
        formData.email,
        formData.password,
        formData.phone
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] relative flex items-center justify-center overflow-hidden bg-[#f5eee4] px-4 py-6">
      <div className="absolute top-0 left-0 w-72 h-72 bg-red-300/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
      <div className="absolute top-1/3 right-10 w-20 h-20 border border-red-300/30 rounded-full hidden md:block" />

      <div className="relative z-10 w-full max-w-4xl">
        <div className="grid md:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(80,45,30,0.12)] border border-white">
          {/* Brand Section */}
          <div className="relative hidden md:flex md:order-2 flex-col justify-between overflow-hidden bg-[#30251f] text-white p-8 lg:p-10">
            <div className="absolute inset-0 bg-gradient-to-br from-[#30251f] via-[#493126] to-[#8e3027]" />
            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full border border-white/10" />
            <div className="absolute -right-10 -top-10 w-52 h-52 rounded-full border border-white/10" />
            <div className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-red-500/10 blur-2xl" />

            <div className="relative z-10">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xl font-bold tracking-[0.2em] uppercase hover:text-red-300 transition-colors"
              >
                <ShoppingBag size={22} /> VENTORA.
              </Link>
              <div className="mt-12">
                <div className="flex items-center gap-2 text-red-300 text-xs font-semibold uppercase tracking-[0.25em] mb-4">
                  <Sparkles size={14} /> Join Ventora
                </div>
                <h1 className="text-3xl lg:text-4xl font-light leading-tight">
                  Begin your
                  <br />
                  signature
                  <br />
                  <span className="font-bold italic text-red-300">
                    journey.
                  </span>
                </h1>
                <p className="text-white/60 text-sm leading-6 mt-4 max-w-sm">
                  Create your account to unlock curated collections, faster
                  checkout, and personalized style updates.
                </p>
              </div>
            </div>
            <div className="relative z-10 flex items-center gap-2 text-xs text-white/50 pt-6">
              <ShieldCheck size={15} />A better shopping experience awaits.
            </div>
          </div>

          {/* Form Section */}
          <div className="md:order-1 p-6 sm:p-8 lg:p-10">
            <Link
              href="/"
              className="md:hidden flex justify-center items-center gap-2 text-xl font-bold tracking-widest text-[#30251f] mb-6"
            >
              <ShoppingBag size={22} /> VENTORA.
            </Link>

            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-500 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.15em]">
                <Sparkles size={12} /> New Member
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#30251f] mt-3">
                Create Account
              </h2>
              <p className="text-gray-400 text-xs sm:text-sm mt-1.5 leading-5">
                Join Ventora for exclusive access and seamless shopping.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-600 px-3.5 py-2.5 rounded-xl mb-4 text-xs sm:text-sm flex items-start gap-2"
              >
                <span className="font-bold">!</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs sm:text-sm font-semibold text-[#30251f] mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative group">
                  <User
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-500 transition-colors"
                  />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#faf9f7] text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-500/10 transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs sm:text-sm font-semibold text-[#30251f] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative group">
                  <Mail
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-500 transition-colors"
                  />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#faf9f7] text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-500/10 transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs sm:text-sm font-semibold text-[#30251f] mb-1.5"
                >
                  Phone Number
                </label>
                <div className="relative group">
                  <Phone
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-500 transition-colors"
                  />
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="01712345678"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 bg-[#faf9f7] text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-500/10 transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs sm:text-sm font-semibold text-[#30251f] mb-1.5"
                >
                  Password
                </label>
                <div className="relative group">
                  <Lock
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-500 transition-colors"
                  />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    placeholder="Create a password (min. 6 characters)"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-gray-200 bg-[#faf9f7] text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-500/10 transition-all duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#a93226] to-[#e34b3d] text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-red-500/20 hover:shadow-red-500/30 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-gray-100 text-center">
              <p className="text-xs sm:text-sm text-gray-500">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-bold text-red-500 hover:text-red-700 transition-colors underline underline-offset-4"
                >
                  Login here
                </Link>
              </p>
            </div>
            <div className="text-center mt-3">
              <Link
                href="/"
                className="text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                ← Back to Home
              </Link>
            </div>
          </div>
        </div>
        <p className="text-center text-xs text-[#8b796c] mt-4">
          © {new Date().getFullYear()} Ventora. All rights reserved.
        </p>
      </div>
    </main>
  );
}
