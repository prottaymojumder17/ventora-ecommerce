'use client';

import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Database,
  History,
  CheckCircle2,
  Download
} from 'lucide-react';

const SECURITY_KEY = 'ventora_security_config_v1';

const INITIAL_LOGS = [
  {
    id: 'aud-1',
    action: 'Admin session verified',
    actor: 'Admin Console',
    time: 'Today'
  },
  {
    id: 'aud-2',
    action: 'Store security rules initialized',
    actor: 'System',
    time: 'Today'
  }
];

export default function AdminSecurityPage() {
  const [config, setConfig] = useState({
    twoFactorEnabled: false,
    captchaOnLogin: true,
    secureCookies: true,
    sessionTimeoutMins: 60
  });
  const [auditLogs, setAuditLogs] = useState(INITIAL_LOGS);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SECURITY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.config) setConfig(parsed.config);
        if (Array.isArray(parsed.auditLogs)) setAuditLogs(parsed.auditLogs);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = (nextConfig, nextLogs) => {
    localStorage.setItem(
      SECURITY_KEY,
      JSON.stringify({ config: nextConfig, auditLogs: nextLogs })
    );
  };

  const toggleSetting = key => {
    const nextConfig = { ...config, [key]: !config[key] };
    const nextLogs = [
      {
        id: `aud-${Date.now()}`,
        action: `Updated ${key} to ${nextConfig[key] ? 'Enabled' : 'Disabled'}`,
        actor: 'Admin',
        time: new Date().toLocaleString()
      },
      ...auditLogs
    ].slice(0, 20);

    setConfig(nextConfig);
    setAuditLogs(nextLogs);
    persist(nextConfig, nextLogs);
    setNotice('Security configuration updated.');
  };

  const handleDownloadBackup = () => {
    const backupPayload = {
      exportedAt: new Date().toISOString(),
      securityConfig: config,
      cms: JSON.parse(localStorage.getItem('ventora_cms_v1') || 'null'),
      payments: JSON.parse(
        localStorage.getItem('ventora_demo_payments_v1') || 'null'
      ),
      shipping: JSON.parse(
        localStorage.getItem('ventora_demo_shipping_v1') || 'null'
      )
    };

    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ventora-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setNotice('Admin configuration backup downloaded.');
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Security Toggles */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck size={18} className="text-red-600" /> Access & Session
            Security
          </h2>
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-900 text-white text-xs font-semibold hover:bg-black"
          >
            <Download size={14} /> Backup JSON
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              key: 'twoFactorEnabled',
              title: 'Two-Factor Auth (2FA)',
              desc: 'Extra verification step for admin sign-in'
            },
            {
              key: 'captchaOnLogin',
              title: 'Login Captcha Protection',
              desc: 'Mitigate automated brute-force attempts'
            },
            {
              key: 'secureCookies',
              title: 'SSL / Cookie Hardening',
              desc: 'Enforce secure cookie & transport flags'
            }
          ].map(item => {
            const active = Boolean(config[item.key]);
            return (
              <div
                key={item.key}
                className="p-4 rounded-2xl border border-gray-200/80 flex flex-col justify-between gap-3 bg-gray-50/40"
              >
                <div>
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <Lock size={14} className="text-gray-600" /> {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSetting(item.key)}
                  className={`w-full py-2 rounded-xl text-xs font-bold ${
                    active
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {active ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Audit Log */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80">
        <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
          <History size={18} className="text-gray-700" /> Activity & Audit Log
        </h3>
        <div className="space-y-2.5 text-xs">
          {auditLogs.map(log => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-gray-100 last:border-0"
            >
              <span className="font-semibold text-gray-800">{log.action}</span>
              <span className="text-gray-500">
                {log.actor} • {log.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
