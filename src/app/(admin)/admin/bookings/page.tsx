'use client';

import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { fetchAllBookingsAdmin } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice, getInitials } from '@/lib/utils';

interface AdminBookingRow {
  id: string;
  customer: string;
  shop: string;
  barber: string;
  service: string;
  type: string;
  token: number;
  status: string;
  price: number;
}

const FALLBACK_BOOKINGS: AdminBookingRow[] = [
  { id: 'b-101', customer: 'Arjun Patel', shop: 'Royal Cuts Salon', barber: 'Rajesh Kumar', service: 'Haircut + Beard', type: 'queue', token: 101, status: 'completed', price: 200 },
  { id: 'b-102', customer: 'Rohit Verma', shop: 'Royal Cuts Salon', barber: 'Rajesh Kumar', service: 'Haircut', type: 'queue', token: 102, status: 'in_service', price: 150 },
  { id: 'b-103', customer: 'Suresh Gupta', shop: 'Royal Cuts Salon', barber: 'Rajesh Kumar', service: 'Haircut + Beard', type: 'walkin', token: 103, status: 'waiting', price: 200 },
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBookingRow[]>(
    isSupabaseConfigured() ? [] : FALLBACK_BOOKINGS
  );
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchAllBookingsAdmin()
      .then(list => {
        if (!active) return;
        setBookings(
          list.map(b => ({
            id: b.id,
            customer: b.customer_name,
            shop: b.shop?.name ?? '—',
            barber: b.barber?.display_name ?? '—',
            service: b.service?.name ?? '—',
            type: b.source,
            token: b.token_number,
            status: b.status,
            price: b.service?.price ?? 0,
          }))
        );
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  const filtered = bookings.filter(
    b =>
      b.customer.toLowerCase().includes(search.toLowerCase()) ||
      b.shop.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Global Bookings Monitor</h1>
          <p className="page-subtitle">Track all online, queue, QR and walk-in bookings across the platform</p>
        </div>
      </div>

      <div className="input-with-icon mb-6" style={{ maxWidth: 400 }}>
        <Search size={18} className="input-icon" />
        <input
          type="text"
          className="input"
          placeholder="Search by customer or shop..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Token</th>
              <th>Customer</th>
              <th>Shop</th>
              <th>Barber</th>
              <th>Service</th>
              <th>Channel</th>
              <th>Price</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                  No bookings found yet.
                </td>
              </tr>
            )}
            {filtered.map(b => (
              <tr key={b.id}>
                <td><span className="token" style={{ fontSize: '10px' }}>#{b.token}</span></td>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="avatar avatar-xs">{getInitials(b.customer)}</div>
                    <strong>{b.customer}</strong>
                  </div>
                </td>
                <td style={{ fontSize: 'var(--text-xs)' }}>{b.shop}</td>
                <td>{b.barber}</td>
                <td>{b.service}</td>
                <td>
                  <span className="badge" style={{ fontSize: '9px', background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>
                    {b.type.toUpperCase()}
                  </span>
                </td>
                <td style={{ fontWeight: 700 }}>{formatPrice(b.price)}</td>
                <td>
                  <span className={`badge ${
                    b.status === 'completed' ? 'badge-success' :
                    b.status === 'in_service' ? 'badge-live' :
                    b.status === 'confirmed' ? 'badge-primary' :
                    b.status === 'cancelled' ? 'badge-danger' : 'badge-warning'
                  }`}>
                    {b.status}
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
