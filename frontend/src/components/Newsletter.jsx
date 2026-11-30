'use client';
import { useState } from 'react';
import api from '@/lib/api';
import Toast from './Toast';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const handleSubscribe = async e => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await api.post('/newsletter', { email });
      setToastMsg('Subscribed successfully! Check your inbox.');
      setToastType('success');
      setShowToast(true);
      setEmail('');
    } catch (error) {
      setToastMsg(error.response?.data?.message || 'Failed to subscribe');
      setToastType('error');
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 max-w-[1920px] mx-auto py-10">
      <div className="bg-primary rounded-3xl text-center px-4 py-20 shadow-xl relative overflow-hidden">
        <h2 className="text-3xl md:text-5xl font-light text-white mb-4">
          Join Our Newsletter
        </h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          Subscribe to get special offers, free giveaways, and
          once-in-a-lifetime deals.
        </p>

        <form
          onSubmit={handleSubscribe}
          className="max-w-md mx-auto flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="flex-1 px-5 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-accent text-white font-medium px-8 py-4 rounded-xl hover:bg-white hover:text-primary transition-colors disabled:opacity-50"
          >
            {loading ? 'Subscribing...' : 'Subscribe'}
          </button>
        </form>
      </div>
      {showToast && (
        <Toast
          message={toastMsg}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </section>
  );
}
