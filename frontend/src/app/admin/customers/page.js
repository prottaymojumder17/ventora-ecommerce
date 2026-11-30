'use client';

import { useState, useEffect, useMemo } from 'react';
import api from '@/lib/api';
import { Search, Mail, Phone, User, Crown } from 'lucide-react';

const SEGMENTS_KEY = 'ventora_customer_segments_v1';

export default function AdminCustomersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('All');
  const [metaMap, setMetaMap] = useState({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SEGMENTS_KEY) || '{}');
      setMetaMap(saved);
    } catch {
      // ignore storage error
    }

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const { data } = await api.get('/auth/users', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (data.success) setUsers(data.users || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const updateUserMeta = (userId, patch) => {
    const current = metaMap[userId] || { segment: 'Regular', active: true };
    const next = { ...metaMap, [userId]: { ...current, ...patch } };
    setMetaMap(next);
    localStorage.setItem(SEGMENTS_KEY, JSON.stringify(next));
  };

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        (user.name || '').toLowerCase().includes(q) ||
        (user.email || '').toLowerCase().includes(q) ||
        (user.phone && user.phone.includes(searchTerm));

      const seg = metaMap[user._id]?.segment || 'Regular';
      const matchesSeg = segmentFilter === 'All' || seg === segmentFilter;

      return matchesSearch && matchesSeg;
    });
  }, [users, searchTerm, segmentFilter, metaMap]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Customers & Segments
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Manage registered users, VIP/wholesale tags & account status
          </p>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl border border-gray-200/80">
          {['All', 'VIP', 'Wholesale', 'Regular'].map(seg => (
            <button
              key={seg}
              type="button"
              onClick={() => setSegmentFilter(seg)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                segmentFilter === seg
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 flex items-center gap-3">
        <Search size={18} className="text-gray-400" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full bg-transparent focus:outline-none text-sm text-gray-800"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-200/80">
            Loading customers...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-2xl border border-gray-200/80">
            No customers found.
          </div>
        ) : (
          filteredUsers.map(user => {
            const meta = metaMap[user._id] || {
              segment: 'Regular',
              active: user.isActive !== false
            };

            return (
              <div
                key={user._id}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 bg-gray-900 text-white rounded-full flex items-center justify-center text-lg font-bold uppercase shrink-0">
                      {user.name?.charAt(0) || 'U'}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 text-base truncate">
                        {user.name}
                      </h3>
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-0.5 ${
                          user.role === 'admin'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {user.role}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateUserMeta(user._id, { active: !meta.active })
                    }
                    className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      meta.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {meta.active ? 'Active' : 'Disabled'}
                  </button>
                </div>

                <div className="space-y-2 text-xs sm:text-sm text-gray-600 border-t border-gray-100 pt-3.5">
                  <p className="flex items-center gap-2.5 truncate">
                    <Mail size={15} className="text-gray-400 shrink-0" />{' '}
                    <span className="truncate">{user.email}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone size={15} className="text-gray-400 shrink-0" />{' '}
                    {user.phone || 'Not provided'}
                  </p>
                  <p className="flex items-center gap-2.5">
                    <User size={15} className="text-gray-400 shrink-0" />{' '}
                    Joined:{' '}
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : '—'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                    <Crown size={14} className="text-amber-500" /> Segment:
                  </span>
                  <select
                    value={meta.segment}
                    onChange={e =>
                      updateUserMeta(user._id, { segment: e.target.value })
                    }
                    className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-semibold bg-white"
                  >
                    <option value="Regular">Regular</option>
                    <option value="VIP">VIP</option>
                    <option value="Wholesale">Wholesale</option>
                  </select>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
