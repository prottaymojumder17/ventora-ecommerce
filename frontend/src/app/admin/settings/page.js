'use client';

import { useEffect, useState } from 'react';
import {
  Save,
  Store,
  Truck,
  ShieldAlert,
  Globe,
  PhoneCall
} from 'lucide-react';
import Toast from '@/components/Toast';

export const SETTINGS_KEY = 'ventora_store_settings_v1';

export default function AdminSettingsPage() {
  const [showToast, setShowToast] = useState(false);
  const [settings, setSettings] = useState({
    storeName: 'Ventora',
    supportEmail: 'support@ventora.com',
    supportPhone: '+880 1712 345678',
    address: '123 Fashion Street, Gulshan, Dhaka 1212, Bangladesh',
    dhakaCharge: 80,
    outsideCharge: 150,
    freeShipThreshold: 3000,
    vatPercent: 5,
    timezone: 'Asia/Dhaka (UTC+6)',
    language: 'English / Bangla',
    maintenanceMode: false
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
      const savedCms = JSON.parse(
        localStorage.getItem('ventora_cms_v1') || 'null'
      );
      setSettings(prev => ({
        ...prev,
        ...(saved || {}),
        ...(savedCms?.contact
          ? {
              address: savedCms.contact.address ?? prev.address,
              supportEmail: savedCms.contact.email ?? prev.supportEmail,
              supportPhone: savedCms.contact.phone ?? prev.supportPhone
            }
          : {})
      }));
    } catch {
      // ignore storage error
    }
  }, []);

  const handleSave = e => {
    e.preventDefault();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

    // Keep ventora_cms_v1 contact block in sync so Contact Us always updates
    try {
      const existingCms = JSON.parse(
        localStorage.getItem('ventora_cms_v1') || '{}'
      );
      localStorage.setItem(
        'ventora_cms_v1',
        JSON.stringify({
          ...existingCms,
          contact: {
            ...(existingCms.contact || {}),
            address: settings.address,
            email: settings.supportEmail,
            phone: settings.supportPhone
          }
        })
      );
      window.dispatchEvent(new Event('ventora-settings-updated'));
    } catch {
      // ignore storage error
    }

    setShowToast(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#30251f]">
          Store & Contact Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#7c675a]">
          Update Contact Us details, shipping rates, tax, localization &
          maintenance mode
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Store & Contact Us Info */}
        <div className="bg-white p-5 sm:p-8 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-4">
          <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2.5 flex items-center gap-2">
            <PhoneCall size={18} className="text-[#a93226]" /> Store & Contact
            Us Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Store Name
              </label>
              <input
                type="text"
                value={settings.storeName}
                onChange={e =>
                  setSettings({ ...settings, storeName: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Contact Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={e =>
                  setSettings({ ...settings, supportEmail: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Contact Phone
              </label>
              <input
                type="text"
                value={settings.supportPhone}
                onChange={e =>
                  setSettings({ ...settings, supportPhone: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Contact Address
              </label>
              <input
                type="text"
                value={settings.address}
                onChange={e =>
                  setSettings({ ...settings, address: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
          </div>
        </div>

        {/* Shipping & VAT */}
        <div className="bg-white p-5 sm:p-8 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-4">
          <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2.5 flex items-center gap-2">
            <Truck size={18} className="text-[#a93226]" /> Shipping & VAT/Tax
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Inside Dhaka (৳)
              </label>
              <input
                type="number"
                value={settings.dhakaCharge}
                onChange={e =>
                  setSettings({
                    ...settings,
                    dhakaCharge: Number(e.target.value) || 0
                  })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Outside Dhaka (৳)
              </label>
              <input
                type="number"
                value={settings.outsideCharge}
                onChange={e =>
                  setSettings({
                    ...settings,
                    outsideCharge: Number(e.target.value) || 0
                  })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Free Shipping Over (৳)
              </label>
              <input
                type="number"
                value={settings.freeShipThreshold}
                onChange={e =>
                  setSettings({
                    ...settings,
                    freeShipThreshold: Number(e.target.value) || 0
                  })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                VAT / Tax (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={settings.vatPercent}
                onChange={e =>
                  setSettings({
                    ...settings,
                    vatPercent: Number(e.target.value) || 0
                  })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
          </div>
        </div>

        {/* Localization & Maintenance */}
        <div className="bg-white p-5 sm:p-8 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-4">
          <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2.5 flex items-center gap-2">
            <Globe size={18} className="text-[#a93226]" /> Localization & System
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Timezone
              </label>
              <input
                type="text"
                value={settings.timezone}
                onChange={e =>
                  setSettings({ ...settings, timezone: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Language / Locale
              </label>
              <input
                type="text"
                value={settings.language}
                onChange={e =>
                  setSettings({ ...settings, language: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-[#f0e6d8]">
            <div className="flex items-center gap-2.5">
              <ShieldAlert size={18} className="text-[#a93226]" />
              <div>
                <p className="text-sm font-semibold text-[#30251f]">
                  Maintenance Mode
                </p>
                <p className="text-xs text-[#7c675a]">
                  Show maintenance notice while updating store
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setSettings(prev => ({
                  ...prev,
                  maintenanceMode: !prev.maintenanceMode
                }))
              }
              className={`px-4 py-2 rounded-xl text-xs font-bold ${
                settings.maintenanceMode
                  ? 'bg-[#a93226] text-white'
                  : 'bg-[#e6d7c3] text-[#30251f]'
              }`}
            >
              {settings.maintenanceMode ? 'Enabled' : 'Off'}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-gradient-to-r from-[#a93226] to-[#e34b3d] text-white px-7 py-3 rounded-xl font-semibold shadow-lg shadow-red-500/20 hover:from-[#8f251c] hover:to-[#ca382d] transition-all flex items-center gap-2 text-sm"
          >
            <Save size={17} /> Save All Settings
          </button>
        </div>
      </form>

      {showToast && (
        <Toast
          message="Settings & Contact Us info saved!"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
