'use client';

import { useEffect, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Save,
  CheckCircle2,
  Plus,
  Trash2,
  ImagePlus
} from 'lucide-react';

export const CMS_STORAGE_KEY = 'ventora_cms_v1';

const DEFAULT_CMS = {
  banners: [
    {
      id: 'hero-1',
      slot: 'Hero Slide 1 (Main Banner)',
      badge: 'SUMMER SALE',
      title: 'Up to 50% Off New Arrivals',
      subtitle:
        "Don't miss out on our biggest sale of the season. Limited stock available.",
      primaryCta: 'Shop Collection',
      primaryHref: '/shop',
      secondaryCta: 'Explore New In',
      secondaryHref: '/shop?sort=newest',
      imageUrl: ''
    },
    {
      id: 'hero-2',
      slot: 'Hero Slide 2',
      badge: 'SIGNATURE EDIT',
      title: 'Timeless Layers & Tailored Ease',
      subtitle: 'Crafted with breathable textures for all-day comfort.',
      primaryCta: 'Browse Edit',
      primaryHref: '/collections',
      secondaryCta: 'View Best Sellers',
      secondaryHref: '/shop?sort=popular',
      imageUrl: ''
    },
    {
      id: 'promo-mid',
      slot: 'Mid-Page Campaign Banner',
      badge: 'LIMITED DROP',
      title: 'Weekend Member Privileges',
      subtitle: 'Extra savings on curated seasonal essentials.',
      primaryCta: 'Shop Now',
      primaryHref: '/shop?sale=true',
      secondaryCta: '',
      secondaryHref: '',
      imageUrl: ''
    },
    {
      id: 'promo-bottom',
      slot: 'Lower / Footer Feature Banner',
      badge: 'FREE DELIVERY',
      title: 'Complimentary Shipping Above ৳3,000',
      subtitle: 'Fast dispatch across Dhaka and nationwide.',
      primaryCta: 'Start Shopping',
      primaryHref: '/shop',
      secondaryCta: '',
      secondaryHref: '',
      imageUrl: ''
    }
  ],
  aboutStory:
    'Ventora blends modern silhouettes, refined fabrics, and everyday versatility.',
  privacyPolicy: 'We protect customer account and order data securely.',
  termsConditions: 'Orders can be reviewed prior to dispatch per store policy.',
  returnPolicy:
    'Eligible unworn items with original tags may be reviewed for return.',
  faqItems: [
    {
      q: 'How long does delivery take?',
      a: 'Inside Dhaka typically 1–2 business days; outside Dhaka 2–4 business days.'
    }
  ]
};

export default function AdminCmsPage() {
  const [cms, setCms] = useState(DEFAULT_CMS);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CMS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setCms(prev => ({
          ...prev,
          ...parsed,
          banners:
            Array.isArray(parsed.banners) && parsed.banners.length > 0
              ? parsed.banners
              : prev.banners,
          faqItems: Array.isArray(parsed.faqItems)
            ? parsed.faqItems
            : prev.faqItems
        }));
      }
    } catch {
      // ignore storage error
    }
  }, []);

  const persistCms = next => {
    setCms(next);
    localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('ventora-cms-updated'));
    setSavedNotice('All banners & CMS content saved!');
  };

  const handleSave = e => {
    e.preventDefault();
    persistCms(cms);
  };

  const updateBanner = (id, field, value) => {
    setCms(prev => ({
      ...prev,
      banners: prev.banners.map(b =>
        b.id === id ? { ...b, [field]: value } : b
      )
    }));
  };

  const handleBannerLocalFile = (id, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateBanner(id, 'imageUrl', String(reader.result || ''));
      setSavedNotice(
        'Banner photo uploaded from device (click Save to apply).'
      );
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const addBannerSlot = () => {
    const nextBanners = [
      ...cms.banners,
      {
        id: `banner-${Date.now()}`,
        slot: `Custom Banner #${cms.banners.length + 1}`,
        badge: 'FEATURED',
        title: 'New Seasonal Banner',
        subtitle: 'Customize headline, badge, buttons & image.',
        primaryCta: 'Explore',
        primaryHref: '/shop',
        secondaryCta: '',
        secondaryHref: '',
        imageUrl: ''
      }
    ];
    persistCms({ ...cms, banners: nextBanners });
  };

  const removeBannerSlot = id => {
    if (cms.banners.length <= 1) return;
    persistCms({
      ...cms,
      banners: cms.banners.filter(b => b.id !== id)
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {savedNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-2xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* All Banners Customizer (Hero + Promo Banners) */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-bold text-[#30251f] flex items-center gap-2">
            <ImageIcon size={18} className="text-[#a93226]" /> Hero & Store
            Banners ({cms.banners.length})
          </h2>

          <button
            type="button"
            onClick={addBannerSlot}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#faf6f0] border border-[#decbb3] text-xs font-bold text-[#30251f] hover:bg-[#f5eee4]"
          >
            <Plus size={14} /> Add Banner Slot
          </button>
        </div>

        <div className="space-y-5">
          {cms.banners.map(banner => (
            <div
              key={banner.id}
              className="p-4 sm:p-5 rounded-2xl bg-[#faf6f0]/70 border border-[#e6d7c3] space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={banner.slot}
                  onChange={e =>
                    updateBanner(banner.id, 'slot', e.target.value)
                  }
                  className="font-bold text-sm text-[#30251f] bg-transparent border-b border-transparent focus:border-[#a93226] outline-none"
                />

                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9] hover:bg-[#fbe5e1] text-[11px] font-bold">
                    <ImagePlus size={13} /> Local Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => handleBannerLocalFile(banner.id, e)}
                      className="hidden"
                    />
                  </label>

                  {cms.banners.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBannerSlot(banner.id)}
                      className="p-1.5 text-[#a93226] hover:bg-[#fdf2f0] rounded-lg"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#30251f] mb-1">
                    Top Badge
                  </label>
                  <input
                    type="text"
                    value={banner.badge}
                    onChange={e =>
                      updateBanner(banner.id, 'badge', e.target.value)
                    }
                    className="w-full px-3.5 py-2 border border-[#decbb3] rounded-xl bg-white text-sm text-[#30251f]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#30251f] mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={banner.title}
                    onChange={e =>
                      updateBanner(banner.id, 'title', e.target.value)
                    }
                    className="w-full px-3.5 py-2 border border-[#decbb3] rounded-xl bg-white text-sm text-[#30251f]"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-[#30251f] mb-1">
                    Subtext / Description
                  </label>
                  <input
                    type="text"
                    value={banner.subtitle}
                    onChange={e =>
                      updateBanner(banner.id, 'subtitle', e.target.value)
                    }
                    className="w-full px-3.5 py-2 border border-[#decbb3] rounded-xl bg-white text-sm text-[#30251f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#30251f] mb-1">
                    Primary Button Label
                  </label>
                  <input
                    type="text"
                    value={banner.primaryCta}
                    onChange={e =>
                      updateBanner(banner.id, 'primaryCta', e.target.value)
                    }
                    className="w-full px-3.5 py-2 border border-[#decbb3] rounded-xl bg-white text-sm text-[#30251f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#30251f] mb-1">
                    Secondary Button Label
                  </label>
                  <input
                    type="text"
                    value={banner.secondaryCta}
                    onChange={e =>
                      updateBanner(banner.id, 'secondaryCta', e.target.value)
                    }
                    className="w-full px-3.5 py-2 border border-[#decbb3] rounded-xl bg-white text-sm text-[#30251f]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#30251f] mb-1">
                    Banner Image URL / Uploaded Data
                  </label>
                  <input
                    type="text"
                    value={banner.imageUrl}
                    onChange={e =>
                      updateBanner(banner.id, 'imageUrl', e.target.value)
                    }
                    placeholder="https://... or local upload"
                    className="w-full px-3.5 py-2 border border-[#decbb3] rounded-xl bg-white text-sm text-[#30251f]"
                  />
                </div>
              </div>

              {banner.imageUrl && (
                <div className="h-28 w-full sm:w-56 rounded-xl overflow-hidden border border-[#e6d7c3] bg-white">
                  <img
                    src={banner.imageUrl}
                    alt={banner.slot}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Store Pages & Policies */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#e6d7c3] shadow-[0_12px_32px_rgba(80,45,30,0.06)] space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-[#30251f] flex items-center gap-2">
          <FileText size={18} className="text-[#a93226]" /> Store Story &
          Policies
        </h2>

        <div>
          <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
            About Us Story
          </label>
          <textarea
            rows="3"
            value={cms.aboutStory}
            onChange={e => setCms({ ...cms, aboutStory: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
              Privacy Policy
            </label>
            <textarea
              rows="3"
              value={cms.privacyPolicy}
              onChange={e => setCms({ ...cms, privacyPolicy: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
              Terms & Conditions
            </label>
            <textarea
              rows="3"
              value={cms.termsConditions}
              onChange={e =>
                setCms({ ...cms, termsConditions: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
              Return & Refund Policy
            </label>
            <textarea
              rows="3"
              value={cms.returnPolicy}
              onChange={e => setCms({ ...cms, returnPolicy: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f]"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-linear-to-r from-[#a93226] to-[#e34b3d] text-white text-sm font-semibold shadow-lg shadow-red-500/20 hover:from-[#8f251c] hover:to-[#ca382d]"
        >
          <Save size={17} /> Save All CMS & Banners
        </button>
      </div>
    </form>
  );
}
