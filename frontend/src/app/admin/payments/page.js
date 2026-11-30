'use client';

import { useEffect, useState } from 'react';
import { formatPrice } from '@/lib/formatPrice';
import {
  CreditCard,
  Smartphone,
  Banknote,
  RefreshCw,
  CheckCircle2,
  Save
} from 'lucide-react';

const STORAGE_KEY = 'ventora_demo_payments_v1';

const INITIAL_GATEWAYS = [
  {
    id: 'cod',
    name: 'Cash on Delivery (COD)',
    type: 'Offline',
    enabled: true,
    fee: '0%',
    note: 'Collect payment upon doorstep delivery'
  },
  {
    id: 'bkash',
    name: 'bKash Merchant (Demo)',
    type: 'Mobile Wallet',
    enabled: true,
    fee: '1.5%',
    note: 'Sandbox merchant mode active for testing'
  },
  {
    id: 'nagad',
    name: 'Nagad Payment (Demo)',
    type: 'Mobile Wallet',
    enabled: false,
    fee: '1.4%',
    note: 'Sandbox gateway ready to enable'
  },
  {
    id: 'sslcommerz',
    name: 'SSLCommerz (Demo)',
    type: 'BD Gateway',
    enabled: false,
    fee: '2.5%',
    note: 'Cards, mobile banking & internet banking'
  },
  {
    id: 'stripe',
    name: 'Stripe / International Card (Demo)',
    type: 'Card',
    enabled: false,
    fee: '2.9% + ৳30',
    note: 'International card checkout preview'
  }
];

const INITIAL_TXNS = [
  {
    id: 'TXN-90841',
    orderId: 'ORD-7741',
    method: 'Cash on Delivery',
    amount: 2450,
    status: 'Pending',
    date: '2026-11-29'
  },
  {
    id: 'TXN-90840',
    orderId: 'ORD-7740',
    method: 'bKash Merchant (Demo)',
    amount: 4890,
    status: 'Paid',
    date: '2026-11-28'
  },
  {
    id: 'TXN-90839',
    orderId: 'ORD-7738',
    method: 'Cash on Delivery',
    amount: 1650,
    status: 'Refunded',
    date: '2026-11-27'
  }
];

export default function AdminPaymentsPage() {
  const [currency, setCurrency] = useState('BDT (৳)');
  const [codLimit, setCodLimit] = useState(50000);
  const [gateways, setGateways] = useState(INITIAL_GATEWAYS);
  const [transactions, setTransactions] = useState(INITIAL_TXNS);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.currency) setCurrency(parsed.currency);
        if (parsed.codLimit) setCodLimit(parsed.codLimit);
        if (Array.isArray(parsed.gateways)) setGateways(parsed.gateways);
        if (Array.isArray(parsed.transactions))
          setTransactions(parsed.transactions);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistState = (nextGateways, nextTxns, nextCurrency, nextCodLimit) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        gateways: nextGateways,
        transactions: nextTxns,
        currency: nextCurrency,
        codLimit: nextCodLimit
      })
    );
  };

  const toggleGateway = id => {
    const updated = gateways.map(g =>
      g.id === id ? { ...g, enabled: !g.enabled } : g
    );
    setGateways(updated);
    persistState(updated, transactions, currency, codLimit);
  };

  const handleRefund = txnId => {
    const updated = transactions.map(t =>
      t.id === txnId ? { ...t, status: 'Refunded' } : t
    );
    setTransactions(updated);
    persistState(gateways, updated, currency, codLimit);
    setSavedNotice(`Refund issued (Demo) for transaction ${txnId}.`);
  };

  const handleSaveSettings = e => {
    e.preventDefault();
    persistState(gateways, transactions, currency, codLimit);
    setSavedNotice('Payment & currency demo settings saved.');
  };

  return (
    <div className="space-y-6">
      {savedNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Gateways Grid */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              Payment Gateways (Demo)
            </h2>
            <p className="text-xs text-gray-500">
              Enable or configure sandbox payment providers
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            Demo Mode
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {gateways.map(gw => (
            <div
              key={gw.id}
              className="p-4 rounded-2xl border border-gray-200/80 flex flex-col justify-between gap-4 bg-gray-50/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                    {gw.id === 'cod' ? (
                      <Banknote size={15} />
                    ) : gw.id === 'bkash' || gw.id === 'nagad' ? (
                      <Smartphone size={15} />
                    ) : (
                      <CreditCard size={15} />
                    )}
                    {gw.type}
                  </span>
                  <span className="text-xs font-mono text-gray-500">
                    Fee: {gw.fee}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-900">{gw.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{gw.note}</p>
              </div>

              <button
                type="button"
                onClick={() => toggleGateway(gw.id)}
                className={`w-full py-2 rounded-xl text-xs font-bold transition-colors ${
                  gw.enabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {gw.enabled ? 'Enabled' : 'Disabled (Click to Enable)'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* COD & Currency Config */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Store Currency
          </label>
          <select
            value={currency}
            onChange={e => setCurrency(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm bg-white"
          >
            <option value="BDT (৳)">BDT (৳)</option>
            <option value="USD ($)">USD ($)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Max COD Order Limit (৳)
          </label>
          <input
            type="number"
            min="0"
            value={codLimit}
            onChange={e => setCodLimit(Number(e.target.value) || 0)}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black transition-colors"
        >
          <Save size={16} /> Save Payment Rules
        </button>
      </form>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">
            Recent Transactions (Demo)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Txn ID</th>
                <th className="p-4 font-semibold">Order</th>
                <th className="p-4 font-semibold">Method</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Refund</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map(txn => (
                <tr key={txn.id} className="hover:bg-gray-50/70">
                  <td className="p-4 font-mono text-xs font-bold text-gray-800">
                    {txn.id}
                  </td>
                  <td className="p-4 font-mono text-xs text-gray-600">
                    {txn.orderId}
                  </td>
                  <td className="p-4 text-gray-800">{txn.method}</td>
                  <td className="p-4 font-bold text-gray-900">
                    ৳{formatPrice(txn.amount)}
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        txn.status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-700'
                          : txn.status === 'Refunded'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {txn.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {txn.status !== 'Refunded' ? (
                      <button
                        type="button"
                        onClick={() => handleRefund(txn.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                      >
                        <RefreshCw size={13} /> Refund
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
