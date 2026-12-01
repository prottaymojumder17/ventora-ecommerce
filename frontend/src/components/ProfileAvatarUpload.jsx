'use client';

import { useState } from 'react';
import { Camera, Trash2, Save } from 'lucide-react';

const compressAvatarFile = (file, maxSize = 600, quality = 0.7) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = event => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(event.target?.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function ProfileAvatarUpload({
  initialAvatar = '',
  userName = 'User',
  onSaved,
  onNotify
}) {
  const [avatar, setAvatar] = useState(initialAvatar);
  const [saving, setSaving] = useState(false);

  const handleFileChange = async e => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onNotify?.('Please select a valid image file', 'error');
      e.target.value = '';
      return;
    }

    try {
      const compressed = await compressAvatarFile(file);
      setAvatar(compressed);
      onNotify?.('Profile photo ready. Click Save to update.', 'success');
    } catch {
      onNotify?.('Failed to process selected image', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveAvatar = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const baseUrl = (
        process.env.NEXT_PUBLIC_API_URL ||
        'https://ventora-backend.vercel.app/api'
      ).replace(/\/+$/, '');

      const res = await fetch(`${baseUrl}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ avatar })
      });

      const data = await res.json();
      if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Failed to update profile image');
      }

      onSaved?.(data.user || { avatar });
      onNotify?.('Profile image updated successfully!', 'success');
    } catch (err) {
      onNotify?.(err.message || 'Could not save profile image', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 p-5 rounded-2xl border border-[#e6d7c3] bg-white">
      <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-[#decbb3] bg-[#faf6f0] shrink-0 flex items-center justify-center">
        {avatar ? (
          <img
            src={avatar}
            alt={userName}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-2xl font-bold text-[#30251f]">
            {userName?.charAt(0)?.toUpperCase() || 'U'}
          </span>
        )}
      </div>

      <div className="flex-1 space-y-3 text-center sm:text-left">
        <div>
          <h3 className="text-sm font-bold text-[#30251f]">Profile Photo</h3>
          <p className="text-xs text-[#7c675a]">
            Upload from your device (auto-compressed to JPEG)
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
          <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9] hover:bg-[#fbe5e1] text-xs font-bold transition-colors">
            <Camera size={15} />
            Upload Photo
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {avatar && (
            <button
              type="button"
              onClick={() => setAvatar('')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#e6d7c3] text-xs font-semibold text-[#7c675a] hover:bg-[#faf6f0]"
            >
              <Trash2 size={14} /> Remove
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveAvatar}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#30251f] text-white text-xs font-semibold hover:bg-[#1f1713] disabled:opacity-50"
          >
            <Save size={14} /> {saving ? 'Saving...' : 'Save Photo'}
          </button>
        </div>
      </div>
    </div>
  );
}
