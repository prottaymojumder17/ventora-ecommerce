'use client';

import { useEffect, useState } from 'react';
import {
  Megaphone,
  Search,
  Mail,
  MessageSquare,
  Bell,
  Share2,
  CheckCircle2,
  Save,
  Send
} from 'lucide-react';

const STORAGE_KEY = 'ventora_marketing_seo_v1';

export default function AdminMarketingPage() {
  const [seo, setSeo] = useState({
    metaTitle: 'Ventora — Modern Apparel & Signature Style',
    metaDescription:
      'Shop curated fashion essentials, seasonal collections, and everyday pieces at Ventora.',
    gaId: '',
    fbPixelId: '',
    instagram: 'https://instagram.com/ventora',
    facebook: 'https://facebook.com/ventora'
  });

  const [campaign, setCampaign] = useState({
    channel: 'Email',
    subject: 'Exclusive Weekend Style Drop',
    message: 'Explore new arrivals and enjoy special member perks on Ventora.'
  });

  const [sentLogs, setSentLogs] = useState([]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.seo) setSeo(parsed.seo);
        if (Array.isArray(parsed.sentLogs)) setSentLogs(parsed.sentLogs);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = (nextSeo, nextLogs) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ seo: nextSeo, sentLogs: nextLogs })
    );
  };

  const handleSaveSeo = e => {
    e.preventDefault();
    persist(seo, sentLogs);
    setNotice('SEO, analytics & social links saved.');
  };

  const handleSendCampaign = e => {
    e.preventDefault();
    if (!campaign.subject.trim() || !campaign.message.trim()) return;

    const entry = {
      id: `cmp-${Date.now()}`,
      channel: campaign.channel,
      subject: campaign.subject.trim(),
      sentAt: new Date().toLocaleString()
    };

    const nextLogs = [entry, ...sentLogs].slice(0, 15);
    setSentLogs(nextLogs);
    persist(seo, nextLogs);
    setNotice(`${campaign.channel} campaign queued (Preview/Demo).`);
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* SEO & Tracking */}
      <form
        onSubmit={handleSaveSeo}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 space-y-5"
      >
        <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
          <Search size={18} className="text-red-600" /> SEO, Analytics & Social
          Links
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Default Meta Title
            </label>
            <input
              type="text"
              value={seo.metaTitle}
              onChange={e => setSeo({ ...seo, metaTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Google Analytics Measurement ID
            </label>
            <input
              type="text"
              value={seo.gaId}
              onChange={e => setSeo({ ...seo, gaId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Default Meta Description
            </label>
            <textarea
              rows="2"
              value={seo.metaDescription}
              onChange={e =>
                setSeo({ ...seo, metaDescription: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Facebook Pixel ID
            </label>
            <input
              type="text"
              value={seo.fbPixelId}
              onChange={e => setSeo({ ...seo, fbPixelId: e.target.value })}
              placeholder="123456789012345"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <Share2 size={13} /> Instagram
              </label>
              <input
                type="url"
                value={seo.instagram}
                onChange={e => setSeo({ ...seo, instagram: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <Share2 size={13} /> Facebook
              </label>
              <input
                type="url"
                value={seo.facebook}
                onChange={e => setSeo({ ...seo, facebook: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black"
          >
            <Save size={16} /> Save Marketing Settings
          </button>
        </div>
      </form>

      {/* Campaign Composer + History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSendCampaign}
          className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 space-y-4"
        >
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Megaphone size={18} className="text-red-600" /> Broadcast Campaign
          </h3>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Channel
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Email', icon: Mail },
                { id: 'SMS', icon: MessageSquare },
                { id: 'Push', icon: Bell }
              ].map(ch => {
                const Icon = ch.icon;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setCampaign({ ...campaign, channel: ch.id })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                      campaign.channel === ch.id
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={14} /> {ch.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Subject / Title
            </label>
            <input
              type="text"
              required
              value={campaign.subject}
              onChange={e =>
                setCampaign({ ...campaign, subject: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Message Body
            </label>
            <textarea
              rows="3"
              required
              value={campaign.message}
              onChange={e =>
                setCampaign({ ...campaign, message: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
          >
            <Send size={15} /> Launch {campaign.channel} Campaign
          </button>
        </form>

        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80">
          <h3 className="text-base font-bold text-gray-900 mb-4">
            Recent Campaigns
          </h3>
          {sentLogs.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">
              No campaigns launched yet.
            </p>
          ) : (
            <div className="space-y-3">
              {sentLogs.map(log => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-200 text-gray-800">
                      {log.channel}
                    </span>
                    <p className="text-sm font-semibold text-gray-900 mt-1">
                      {log.subject}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500 shrink-0">
                    {log.sentAt}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
