'use client';

import { useEffect, useState } from 'react';
import { Truck, MapPin, Plus, CheckCircle2, Save } from 'lucide-react';

const STORAGE_KEY = 'ventora_demo_shipping_v1';

const INITIAL_COURIERS = [
  {
    id: 'pathao',
    name: 'Pathao Courier (Demo)',
    active: true,
    eta: '24–48 hrs',
    sampleTracking: 'PTH-BD-882910'
  },
  {
    id: 'steadfast',
    name: 'Steadfast Courier (Demo)',
    active: true,
    eta: '24–72 hrs',
    sampleTracking: 'SF-BD-441029'
  },
  {
    id: 'redx',
    name: 'RedX Delivery (Demo)',
    active: false,
    eta: '24–72 hrs',
    sampleTracking: 'RDX-BD-319044'
  }
];

export default function AdminShippingPage() {
  const [zones, setZones] = useState({
    insideDhaka: 80,
    outsideDhaka: 150,
    freeShippingMin: 3000,
    method: 'flat_with_free_threshold'
  });
  const [couriers, setCouriers] = useState(INITIAL_COURIERS);
  const [hubs, setHubs] = useState([
    'Gulshan Flagship Hub, Dhaka',
    'Chattogram Agrabad Hub'
  ]);
  const [newHub, setNewHub] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.zones) setZones(parsed.zones);
        if (Array.isArray(parsed.couriers)) setCouriers(parsed.couriers);
        if (Array.isArray(parsed.hubs)) setHubs(parsed.hubs);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const saveAll = (nextZones, nextCouriers, nextHubs) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        zones: nextZones,
        couriers: nextCouriers,
        hubs: nextHubs
      })
    );
  };

  const toggleCourier = id => {
    const updated = couriers.map(c =>
      c.id === id ? { ...c, active: !c.active } : c
    );
    setCouriers(updated);
    saveAll(zones, updated, hubs);
  };

  const handleAddHub = e => {
    e.preventDefault();
    if (!newHub.trim()) return;
    const updated = [...hubs, newHub.trim()];
    setHubs(updated);
    setNewHub('');
    saveAll(zones, couriers, updated);
    setNotice('Pickup location added.');
  };

  const handleSaveRates = e => {
    e.preventDefault();
    saveAll(zones, couriers, hubs);
    setNotice('Shipping zones & rates saved.');
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Shipping Zones & Rates */}
      <form
        onSubmit={handleSaveRates}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
            <Truck size={18} className="text-red-600" /> Shipping Zones & Rates
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Inside Dhaka (৳)
            </label>
            <input
              type="number"
              min="0"
              value={zones.insideDhaka}
              onChange={e =>
                setZones({ ...zones, insideDhaka: Number(e.target.value) || 0 })
              }
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Outside Dhaka (৳)
            </label>
            <input
              type="number"
              min="0"
              value={zones.outsideDhaka}
              onChange={e =>
                setZones({
                  ...zones,
                  outsideDhaka: Number(e.target.value) || 0
                })
              }
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Free Shipping Above (৳)
            </label>
            <input
              type="number"
              min="0"
              value={zones.freeShippingMin}
              onChange={e =>
                setZones({
                  ...zones,
                  freeShippingMin: Number(e.target.value) || 0
                })
              }
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black"
          >
            <Save size={16} /> Save Shipping Rates
          </button>
        </div>
      </form>

      {/* Couriers (Demo) */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base sm:text-lg font-bold text-gray-900">
            Courier Integrations (Demo)
          </h3>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700">
            Sandbox Preview
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {couriers.map(courier => (
            <div
              key={courier.id}
              className="p-4 rounded-2xl border border-gray-200/80 flex flex-col justify-between gap-4"
            >
              <div>
                <h4 className="text-sm font-bold text-gray-900">
                  {courier.name}
                </h4>
                <p className="text-xs text-gray-500 mt-1">ETA: {courier.eta}</p>
                <p className="text-xs font-mono text-gray-600 mt-2 bg-gray-100 px-2.5 py-1 rounded-lg inline-block">
                  Sample: {courier.sampleTracking}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleCourier(courier.id)}
                className={`w-full py-2 rounded-xl text-xs font-bold ${
                  courier.active
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {courier.active ? 'Connected (Demo)' : 'Connect Courier'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Pickup Hubs */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 space-y-4">
        <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
          <MapPin size={18} className="text-gray-700" /> Pickup Locations
        </h3>

        <form onSubmit={handleAddHub} className="flex gap-2">
          <input
            type="text"
            value={newHub}
            onChange={e => setNewHub(e.target.value)}
            placeholder="Add new pickup hub address..."
            className="flex-1 px-3.5 py-2 border border-gray-300 rounded-xl text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black"
          >
            <Plus size={16} /> Add Hub
          </button>
        </form>

        <div className="space-y-2">
          {hubs.map((hub, i) => (
            <div
              key={`${hub}-${i}`}
              className="px-4 py-2.5 rounded-xl bg-gray-50 text-sm text-gray-800 border border-gray-100"
            >
              {hub}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
