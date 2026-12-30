'use client';

import { useState, useEffect } from 'react';
import { Search, Star } from 'lucide-react';
import { mockBarbers } from '@/lib/mock-data';
import { fetchAllBarbersAdmin } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getInitials } from '@/lib/utils';
import type { BarberWithStatus } from '@/types';

type AdminBarberRow = BarberWithStatus & { shop?: { name: string } | null };

export default function AdminBarbersPage() {
  const [barbers, setBarbers] = useState<AdminBarberRow[]>(
    isSupabaseConfigured() ? [] : mockBarbers.map(b => ({ ...b, shop: { name: 'Royal Cuts Salon' } }))
  );
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchAllBarbersAdmin()
      .then(data => {
        if (active) setBarbers(data);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  const filtered = barbers.filter(b =>
    b.display_name.toLowerCase().includes(search.toLowerCase()) ||
    (b.shop?.name ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Barbers</h1>
          <p className="page-subtitle">Directory of all barbers registered across partner shops</p>
        </div>
      </div>

      <div className="input-with-icon mb-6" style={{ maxWidth: 400 }}>
        <Search size={18} className="input-icon" />
        <input
          type="text"
          className="input"
          placeholder="Search barber or shop..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Barber</th>
              <th>Shop</th>
              <th>Experience</th>
              <th>Specialties</th>
              <th>Rating</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                  No barbers found.
                </td>
              </tr>
            )}
            {filtered.map(b => (
              <tr key={b.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="avatar avatar-sm">{getInitials(b.display_name)}</div>
                    <strong>{b.display_name}</strong>
                  </div>
                </td>
                <td>{b.shop?.name ?? '—'}</td>
                <td>{b.years_experience} yrs</td>
                <td>
                  <div className="flex gap-1 flex-wrap">
                    {b.specialties.map(s => (
                      <span key={s} className="badge badge-primary" style={{ fontSize: '9px' }}>{s}</span>
                    ))}
                  </div>
                </td>
                <td>
                  <div className="flex items-center gap-1">
                    <Star size={12} className="star star-filled" />
                    <strong>{b.rating}</strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: '10px' }}>({b.total_ratings})</span>
                  </div>
                </td>
                <td>
                  <span className={`badge ${b.is_on_leave ? 'badge-danger' : b.is_on_break ? 'badge-warning' : 'badge-success'}`}>
                    {b.is_on_leave ? 'On Leave' : b.is_on_break ? 'On Break' : 'Available'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
