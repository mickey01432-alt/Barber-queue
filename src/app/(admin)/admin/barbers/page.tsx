'use client';

import { useState } from 'react';
import { Scissors, Search, Star, Store, CheckCircle2, Coffee } from 'lucide-react';
import { mockBarbers, mockShops } from '@/lib/mock-data';
import { getInitials } from '@/lib/utils';

export default function AdminBarbersPage() {
  const [search, setSearch] = useState('');

  const filtered = mockBarbers.filter(b => b.display_name.toLowerCase().includes(search.toLowerCase()));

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
          placeholder="Search barber name..."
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
            {filtered.map(b => (
              <tr key={b.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="avatar avatar-sm">{getInitials(b.display_name)}</div>
                    <strong>{b.display_name}</strong>
                  </div>
                </td>
                <td>Royal Cuts Salon</td>
                <td>{b.years_experience} yrs</td>
                <td>
                  <div className="flex gap-1 flex-wrap">
                    {b.specialties.map(s => <span key={s} className="badge badge-primary" style={{ fontSize: '9px' }}>{s}</span>)}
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
                  <span className={`badge ${b.is_on_break ? 'badge-warning' : 'badge-success'}`}>
                    {b.is_on_break ? 'On Break' : 'Available'}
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
