'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { UserCog, Shield, Plus, CheckCircle2 } from 'lucide-react';

const ROLES_KEY = 'ventora_staff_roles_v1';

const DEFAULT_STAFF = [
  {
    id: 'st-1',
    name: 'Super Admin',
    email: 'admin@ventora.com',
    role: 'Super Admin',
    permissions: 'Full Access'
  },
  {
    id: 'st-2',
    name: 'Operations Manager',
    email: 'ops@ventora.com',
    role: 'Manager',
    permissions: 'Orders, Inventory, Shipping'
  },
  {
    id: 'st-3',
    name: 'Content Editor',
    email: 'editor@ventora.com',
    role: 'Editor',
    permissions: 'Products, CMS, Reviews'
  }
];

export default function AdminUsersRolesPage() {
  const [staff, setStaff] = useState(DEFAULT_STAFF);
  const [registeredCount, setRegisteredCount] = useState(0);
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Manager'
  });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ROLES_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) {
        setStaff(saved);
      }
    } catch {
      // ignore storage errors
    }

    const token = localStorage.getItem('token');
    if (token) {
      api
        .get('/auth/users', { headers: { Authorization: `Bearer ${token}` } })
        .then(({ data }) => {
          if (Array.isArray(data?.users)) {
            setRegisteredCount(data.users.length);
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleAddStaff = e => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;

    const permsMap = {
      'Super Admin': 'Full Access',
      Manager: 'Orders, Inventory, Shipping',
      Editor: 'Products, CMS, Reviews'
    };

    const next = [
      ...staff,
      {
        id: `st-${Date.now()}`,
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        permissions: permsMap[form.role] || 'Limited Access'
      }
    ];

    setStaff(next);
    localStorage.setItem(ROLES_KEY, JSON.stringify(next));
    setForm({ name: '', email: '', role: 'Manager' });
    setNotice('Staff role assignment saved.');
  };

  return (
    <div className="space-y-6">
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="bg-white p-5 rounded-2xl border border-gray-200/80 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
            <UserCog size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Admin Roles & Access Control
            </h2>
            <p className="text-xs text-gray-500">
              Total registered store accounts: {registeredCount}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddStaff}
          className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 space-y-4 h-fit"
        >
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Plus size={18} /> Assign Staff Role
          </h3>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Staff member name"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Email *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="staff@ventora.com"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Role
            </label>
            <select
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm bg-white"
            >
              <option value="Super Admin">Super Admin</option>
              <option value="Manager">Manager</option>
              <option value="Editor">Editor</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black"
          >
            Save Role
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4 font-semibold">Member</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Permissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {staff.map(member => (
                  <tr key={member.id} className="hover:bg-gray-50/70">
                    <td className="p-4">
                      <p className="font-semibold text-gray-900">
                        {member.name}
                      </p>
                      <p className="text-xs text-gray-500">{member.email}</p>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-800">
                        <Shield size={12} /> {member.role}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-600">
                      {member.permissions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
