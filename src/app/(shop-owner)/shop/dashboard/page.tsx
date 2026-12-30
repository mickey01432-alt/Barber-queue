'use client';

import { useState, useEffect } from 'react';
import {
  Users, CheckCircle2, DollarSign, Calendar, Star, AlertTriangle
} from 'lucide-react';
import { mockDashboardStats, mockQueueEntries, mockBarbers } from '@/lib/mock-data';
import {
  fetchBarbersWithStatus,
  fetchQueueEntriesForShop,
  fetchShopBookings,
} from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice, getInitials } from '@/lib/utils';
import type { BarberWithStatus, QueueEntry, Booking } from '@/types';

export default function ShopDashboardPage() {
  const currentUser = useCurrentUser();
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');

  const [barbers, setBarbers] = useState<BarberWithStatus[]>(isSupabaseConfigured() ? [] : mockBarbers);
  const [queueEntries, setQueueEntries] = useState<QueueEntry[]>(isSupabaseConfigured() ? [] : mockQueueEntries);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    let active = true;
    Promise.all([
      fetchBarbersWithStatus(shopId),
      fetchQueueEntriesForShop(shopId),
      fetchShopBookings(shopId),
    ])
      .then(([bData, qData, bkData]) => {
        if (!active) return;
        setBarbers(bData);
        setQueueEntries(qData);
        setBookings(bkData);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [shopId]);

  const completedBookings = bookings.filter(b => b.status === 'completed');
  const pendingAppointments = bookings.filter(
    b => b.booking_type === 'scheduled' && ['pending', 'confirmed'].includes(b.status)
  );
  const noShows = bookings.filter(b => ['missed', 'no_show'].includes(b.status));
  const todayRevenue = completedBookings.reduce((sum, b) => sum + (b.service?.price ?? 0), 0);

  const stats = isSupabaseConfigured()
    ? {
        total_customers: bookings.length,
        attended_customers: completedBookings.length,
        pending_appointments: pendingAppointments.length,
        no_show_customers: noShows.length,
        today_revenue: todayRevenue,
        active_barbers: barbers.filter(b => b.is_available && !b.is_on_leave).length,
      }
    : mockDashboardStats;

  return (
    <div className="shop-dashboard animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shop Dashboard</h1>
          <p className="page-subtitle" suppressHydrationWarning>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="grid grid-4 stagger-children" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(117, 125, 111, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={22} color="var(--secondary-light)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--secondary-light)' }}>{stats.total_customers}</div>
          <div className="stat-label">Total Bookings</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(93, 140, 102, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={22} color="var(--success)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.attended_customers}</div>
          <div className="stat-label">Completed</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(212, 163, 89, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={22} color="var(--warning)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.pending_appointments}</div>
          <div className="stat-label">Pending Appointments</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(109, 8, 8, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={22} color="var(--primary-light)" />
            </div>
          </div>
          <div className="stat-value text-gradient">{formatPrice(stats.today_revenue)}</div>
          <div className="stat-label">Revenue</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3>
              <span className="status-dot status-dot-online status-dot-pulse" style={{ marginRight: 'var(--space-2)' }}></span>
              Live Queue
            </h3>
            <span className="badge badge-info">{queueEntries.length} in queue</span>
          </div>

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Barber</th>
                  <th>Wait</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {queueEntries.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                      No active customers in queue right now.
                    </td>
                  </tr>
                )}
                {queueEntries.map(entry => (
                  <tr key={entry.id}>
                    <td>
                      <span className="token" style={{ fontSize: 'var(--text-xs)' }}>
                        #{entry.booking?.token_number}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="avatar avatar-xs">{getInitials(entry.booking?.customer_name || 'G')}</div>
                        <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{entry.booking?.customer_name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)' }}>
                      {entry.booking?.service?.name || 'Haircut'}
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)' }}>
                      {barbers.find(b => b.id === entry.barber_id)?.display_name || 'Barber'}
                    </td>
                    <td>
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--warning)', fontWeight: 600 }}>
                        ~{entry.estimated_wait_minutes}m
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${entry.status === 'in_service' ? 'badge-success' : 'badge-warning'}`}>
                        {entry.status === 'in_service' ? 'Serving' : 'Waiting'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-4">
            <h3>Barber Status</h3>
            <span className="badge badge-success">{stats.active_barbers} active</span>
          </div>

          <div className="barber-status-list">
            {barbers.map(barber => {
              const statusColor =
                barber.barber_status?.status === 'serving' ? 'var(--success)' :
                barber.barber_status?.status === 'on_break' ? 'var(--warning)' :
                barber.barber_status?.status === 'idle' ? 'var(--secondary)' : 'var(--text-muted)';

              return (
                <div key={barber.id} className="card" style={{ padding: 'var(--space-4)' }}>
                  <div className="flex items-center gap-3">
                    <div className="avatar avatar-md" style={{ fontSize: 'var(--text-sm)' }}>
                      {getInitials(barber.display_name)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="flex items-center gap-2">
                        <span style={{ fontWeight: 600 }}>{barber.display_name}</span>
                        <span className="status-dot" style={{ background: statusColor, boxShadow: `0 0 8px ${statusColor}` }}></span>
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {barber.barber_status?.status === 'serving' ? 'Currently serving a customer' :
                         barber.barber_status?.status === 'on_break' ? 'On break' :
                         barber.barber_status?.status === 'idle' ? 'Ready for next customer' : 'Offline'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="flex items-center gap-1" style={{ fontSize: 'var(--text-sm)' }}>
                        <Star size={12} className="star star-filled" />
                        <span style={{ fontWeight: 600 }}>{barber.rating}</span>
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {barber.queue_length} in queue
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center mb-4" style={{ marginTop: 'var(--space-8)' }}>
            <h3>
              <AlertTriangle size={16} style={{ color: 'var(--danger)', marginRight: 'var(--space-2)' }} />
              No-Shows / Missed
            </h3>
            <span className="badge badge-danger">{stats.no_show_customers}</span>
          </div>

          <div className="card" style={{ padding: 'var(--space-4)', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
              {stats.no_show_customers} missed tokens recorded
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: var(--space-8);
        }
        .barber-status-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        @media (max-width: 1024px) {
          .dashboard-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
