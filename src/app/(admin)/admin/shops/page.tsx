'use client';

import { useState } from 'react';
import { Store, CheckCircle2, XCircle, Search, Star, MapPin, Plus, ShieldCheck } from 'lucide-react';
import { mockShops } from '@/lib/mock-data';
import { formatPrice, getInitials } from '@/lib/utils';
import { ShopWithDistance } from '@/types';

export default function AdminShopsPage() {
  const [shops, setShops] = useState<ShopWithDistance[]>(mockShops);
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [search, setSearch] = useState('');

  const handleApprove = (id: string) => {
    setShops(shops.map(s => s.id === id ? { ...s, status: 'approved' } : s));
  };

  const handleSuspend = (id: string) => {
    setShops(shops.map(s => s.id === id ? { ...s, status: 'suspended' } : s));
  };

  const filtered = shops.filter(s => {
    if (filter === 'approved' && s.status !== 'approved') return false;
    if (filter === 'pending' && s.status !== 'pending') return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.city.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Barber Shops</h1>
          <p className="page-subtitle">Approve new onboardings, view active listings & manage shop compliance</p>
        </div>
      </div>

      <div className="flex justify-between items-center gap-4 mb-6 flex-wrap">
        <div className="input-with-icon" style={{ flex: 1, minWidth: 260 }}>
          <Search size={18} className="input-icon" />
          <input
            type="text"
            className="input"
            placeholder="Search by shop name, city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {(['all', 'approved', 'pending'] as const).map(tab => (
            <button
              key={tab}
              className={`tab ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Shop</th>
              <th>City</th>
              <th>Owner / Contact</th>
              <th>Rating</th>
              <th>Active Barbers</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="avatar avatar-sm">{getInitials(s.name)}</div>
                    <div>
                      <strong style={{ fontSize: 'var(--text-sm)' }}>{s.name}</strong>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{s.address}</div>
                    </div>
                  </div>
                </td>
                <td>{s.city}</td>
                <td style={{ fontSize: 'var(--text-xs)' }}>{s.phone}</td>
                <td>
                  <div className="flex items-center gap-1">
                    <Star size={12} className="star star-filled" />
                    <span style={{ fontWeight: 600 }}>{s.rating}</span>
                  </div>
                </td>
                <td>
                  <span className="badge badge-info">{s.active_barbers} barbers</span>
                </td>
                <td>
                  <span className={`badge ${s.status === 'approved' ? 'badge-success' : s.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                    {s.status}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    {s.status !== 'approved' && (
                      <button className="btn btn-sm btn-success" onClick={() => handleApprove(s.id)}>
                        Approve
                      </button>
                    )}
                    {s.status === 'approved' && (
                      <button className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => handleSuspend(s.id)}>
                        Suspend
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
