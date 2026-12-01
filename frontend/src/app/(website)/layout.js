'use client';

import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';

const STORE_SETTINGS_KEY = 'ventora_store_settings_v1';
const SITE_SETTINGS_KEY = 'ventora_site_settings_v1';

const syncBrowserFaviconAndTitle = () => {
  if (typeof window === 'undefined') return;
  try {
    const storeRaw = localStorage.getItem(STORE_SETTINGS_KEY);
    const siteRaw = localStorage.getItem(SITE_SETTINGS_KEY);
    const storeParsed = storeRaw ? JSON.parse(storeRaw) : {};
    const siteParsed = siteRaw ? JSON.parse(siteRaw) : {};

    const faviconUrl = String(
      storeParsed?.faviconUrl || siteParsed?.faviconUrl || ''
    ).trim();
    const siteTitle = String(
      storeParsed?.siteTitle || siteParsed?.siteTitle || ''
    ).trim();

    if (faviconUrl) {
      let iconLink =
        document.querySelector("link[rel='icon']") ||
        document.querySelector("link[rel='shortcut icon']");

      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }

      if (faviconUrl.startsWith('data:image/png')) {
        iconLink.type = 'image/png';
      } else if (
        faviconUrl.startsWith('data:image/jpeg') ||
        faviconUrl.startsWith('data:image/jpg')
      ) {
        iconLink.type = 'image/jpeg';
      } else if (faviconUrl.startsWith('data:image/svg+xml')) {
        iconLink.type = 'image/svg+xml';
      } else if (faviconUrl.startsWith('data:image/webp')) {
        iconLink.type = 'image/webp';
      }

      iconLink.href = faviconUrl;
    }

    if (siteTitle) {
      document.title = siteTitle;
    }
  } catch {
    // ignore storage/DOM errors
  }
};

export default function WebsiteLayout({ children }) {
  useEffect(() => {
    syncBrowserFaviconAndTitle();

    const handleUpdate = () => syncBrowserFaviconAndTitle();
    window.addEventListener('ventora-settings-updated', handleUpdate);
    window.addEventListener('ventora-site-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('ventora-settings-updated', handleUpdate);
      window.removeEventListener('ventora-site-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
      <ScrollToTop />
    </div>
  );
}
