'use client';

import { useEffect } from 'react';

const STORE_SETTINGS_KEY = 'ventora_store_settings_v1';
const SITE_SETTINGS_KEY = 'ventora_site_settings_v1';

export function applyStoredFaviconAndTitle() {
  if (typeof window === 'undefined') return;
  try {
    const storeRaw = localStorage.getItem(STORE_SETTINGS_KEY);
    const siteRaw = localStorage.getItem(SITE_SETTINGS_KEY);

    const storeData = storeRaw ? JSON.parse(storeRaw) : {};
    const siteData = siteRaw ? JSON.parse(siteRaw) : {};

    const faviconUrl = String(
      storeData?.faviconUrl || siteData?.faviconUrl || ''
    ).trim();
    const siteTitle = String(
      storeData?.siteTitle || siteData?.siteTitle || ''
    ).trim();

    if (faviconUrl) {
      const icons = document.querySelectorAll(
        "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']"
      );

      let mimeType = '';
      if (faviconUrl.startsWith('data:image/png')) {
        mimeType = 'image/png';
      } else if (
        faviconUrl.startsWith('data:image/jpeg') ||
        faviconUrl.startsWith('data:image/jpg')
      ) {
        mimeType = 'image/jpeg';
      } else if (faviconUrl.startsWith('data:image/svg+xml')) {
        mimeType = 'image/svg+xml';
      } else if (faviconUrl.startsWith('data:image/webp')) {
        mimeType = 'image/webp';
      } else if (faviconUrl.endsWith('.png')) {
        mimeType = 'image/png';
      } else if (faviconUrl.endsWith('.svg')) {
        mimeType = 'image/svg+xml';
      } else if (faviconUrl.endsWith('.webp')) {
        mimeType = 'image/webp';
      } else if (faviconUrl.endsWith('.ico')) {
        mimeType = 'image/x-icon';
      }

      if (icons.length > 0) {
        icons.forEach(el => {
          if (mimeType) el.setAttribute('type', mimeType);
          el.setAttribute('href', faviconUrl);
        });
      } else {
        const link = document.createElement('link');
        link.rel = 'icon';
        if (mimeType) link.type = mimeType;
        link.href = faviconUrl;
        document.head.appendChild(link);
      }
    }

    if (siteTitle) {
      document.title = siteTitle;
    }
  } catch {
    // ignore storage/DOM errors
  }
}

export default function SiteFaviconSync() {
  useEffect(() => {
    applyStoredFaviconAndTitle();

    const handleSync = () => {
      applyStoredFaviconAndTitle();
    };

    window.addEventListener('ventora-settings-updated', handleSync);
    window.addEventListener('ventora-site-updated', handleSync);
    window.addEventListener('storage', handleSync);

    const handleVisibilityOrFocus = () => {
      applyStoredFaviconAndTitle();
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      window.removeEventListener('ventora-settings-updated', handleSync);
      window.removeEventListener('ventora-site-updated', handleSync);
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  return null;
}
