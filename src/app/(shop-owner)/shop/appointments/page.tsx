'use client';

import { useState, useEffect } from 'react';
import { Clock, CheckCircle2, XCircle, Search } from 'lucide-react';
import { fetchShopBookings, updateBookingStatusRecord } from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice, getInitials } from '@/lib/utils';

interface ShopAppointmentRow {
  id: string;
  name: string;
  phone: string;
  barber: string;
  service: string;
  time: string;
  status: string;
  price: number;
}

const FALLBACK_APPOINTMENTS: ShopAppointmentRow[] = [
  { id: 'apt-1', name: 'Rohan Deshmukh', phone: '+91 98765 11223', barber: 'Rajesh Kumar', service: 'Haircut + Beard', time: '10:30 AM', status: 'confirmed', price: 200 },
  { id: 'apt-2', name: 'Karthik Rao', phone: '+91 97654 22334', barber: 'Amit Sharma', service: 'Hair Styling', time: '11:15 AM', status: 'pending', price: 250 },
  { id: 'apt-3', name: 'Manish Pandey', phone: '+91 96543 33445', barber: 'Vikram Singh', service: 'Hot Towel Shave', time: '02:00 PM', status: 'confirmed', price: 120 },
];

export default function ShopAppointmentsPage() {
  const currentUser = useCurrentUser();
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');

  const [appointments, setAppointments] = useState<ShopAppointmentRow[]>(
    isSupabaseConfigured() ? [] : FALLBACK_APPOINTMENTS
  );
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    let active = true;
    fetchShopBookings(shopId)
      .then(bookings => {
        if (!active) return;
        const rows = bookings
          .filter(b => b.booking_type === 'scheduled')
          .map(b => ({
            id: b.id,
            name: b.customer_name,
            phone: b.customer_phone,
            barber: b.barber?.display_name ?? 'Barber',
            service: b.service?.name ?? 'Service',
            time: b.scheduled_at
              ? new Date(b.scheduled_at).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Scheduled',
            status: b.status,
            price: b.service?.price ?? 0,
          }));
        setAppointments(rows);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [shopId]);

  const handleStatusChange = async (id: string, status: 'confirmed' | 'cancelled') => {
    setAppointments(prev => prev.map(a => (a.id === id ? { ...a, status } : a)));
    await updateBookingStatusRecord(id, status).catch(console.error);
  };

  const filteredApts = appointments.filter(apt => {
    if (filter !== 'all' && apt.status !== filter) return false;
    if (search && !apt.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">Manage upcoming and scheduled appointments</p>
        </div>
      </div>

      <div className="flex justify-between items-center gap-4 mb-6 flex-wrap">
        <div className="input-with-icon" style={{ flex: 1, minWidth: 260 }}>
          <Search size={18} className="input-icon" />
          <input
            type="text"
            className="input"
            placeholder="Search customer name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {(['all', 'pending', 'confirmed', 'completed'] as const).map(tab => (
            <button
              key={tab}
              className={`tab ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>Barber</th>
              <th>Service</th>
              <th>Schedule</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredApts.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                  No scheduled appointments found.
                </td>
              </tr>
            )}
            {filteredApts.map(apt => (
              <tr key={apt.id}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="avatar avatar-xs">{getInitials(apt.name)}</div>
                    <strong>{apt.name}</strong>
                  </div>
                </td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{apt.phone}</td>
                <td>{apt.barber}</td>
                <td>{apt.service}</td>
                <td>
                  <div className="flex items-center gap-1 text-xs">
                    <Clock size={12} />
                    <span>{apt.time}</span>
                  </div>
                </td>
                <td style={{ fontWeight: 700 }}>{formatPrice(apt.price)}</td>
                <td>
                  <span className={`badge ${apt.status === 'confirmed' ? 'badge-success' : apt.status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`}>
                    {apt.status}
                  </span>
                </td>
                <td>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Confirm"
                      onClick={() => handleStatusChange(apt.id, 'confirmed')}
                    >
                      <CheckCircle2 size={16} color="var(--success)" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Cancel"
                      onClick={() => handleStatusChange(apt.id, 'cancelled')}
                    >
                      <XCircle size={16} color="var(--danger)" />
                    </button>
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
