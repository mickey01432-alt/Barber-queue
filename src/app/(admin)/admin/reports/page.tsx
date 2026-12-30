'use client';

import { useState, useEffect, useMemo } from 'react';
import { Zap } from 'lucide-react';
import { fetchAdminAnalyticsSnapshot } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import type { Booking, ShopWithDistance } from '@/types';

const TIME_WINDOWS = [
  { label: '09:00 AM – 11:00 AM', startHour: 9, endHour: 11 },
  { label: '11:00 AM – 02:00 PM', startHour: 11, endHour: 14 },
  { label: '02:00 PM – 04:00 PM', startHour: 14, endHour: 16 },
  { label: '04:00 PM – 06:00 PM', startHour: 16, endHour: 18 },
  { label: '06:00 PM – 09:00 PM', startHour: 18, endHour: 21 },
];

export default function AdminReportsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [shops, setShops] = useState<ShopWithDistance[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured());

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchAdminAnalyticsSnapshot()
      .then(data => {
        if (!active) return;
        setBookings(data.bookings);
        setShops(data.shops);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const hourlyStats = useMemo(() => {
    const counts = TIME_WINDOWS.map(w => ({
      ...w,
      count: 0,
    }));

    for (const b of bookings) {
      const hour = new Date(b.scheduled_at || b.created_at).getHours();
      const bucket = counts.find(c => hour >= c.startHour && hour < c.endHour);
      if (bucket) bucket.count += 1;
    }

    const maxCount = Math.max(1, ...counts.map(c => c.count));

    return counts.map(c => {
      const ratio = bookings.length === 0 ? 0 : c.count / maxCount;
      let status = 'Low Traffic';
      let wait = '5–10 min';
      let recommendation = 'Best window for quick walk-ins';
      let cls = 'badge-success';

      if (bookings.length === 0) {
        status = 'No Data Yet';
        wait = '—';
        recommendation = 'Collect bookings to unlock traffic insights';
        cls = 'badge-info';
      } else if (ratio >= 0.75) {
        status = 'Peak Rush';
        wait = '30–45 min';
        recommendation = 'High congestion — encourage scheduled slots';
        cls = 'badge-danger';
      } else if (ratio >= 0.45) {
        status = 'Moderate';
        wait = '15–25 min';
        recommendation = 'Typical steady flow';
        cls = 'badge-warning';
      }

      return { ...c, status, wait, recommendation, cls };
    });
  }, [bookings]);

  const totalBookings = bookings.length;
  const completedCount = bookings.filter(b => b.status === 'completed').length;
  const cancelledOrMissed = bookings.filter(b => ['cancelled', 'missed', 'no_show'].includes(b.status)).length;
  const completionRate =
    totalBookings === 0 ? 0 : Math.round((completedCount / Math.max(1, completedCount + cancelledOrMissed)) * 100);
  const avgWaitAcrossShops =
    shops.length === 0 ? 0 : Math.round(shops.reduce((s, sh) => s + sh.current_wait_minutes, 0) / shops.length);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Analytics &amp; Busy-Time Insights</h1>
          <p className="page-subtitle">Live traffic distribution and throughput built from real bookings</p>
        </div>
      </div>

      {/* Busy-Time Insights */}
      <div className="card card-solid mb-8" style={{ padding: 'var(--space-6)' }}>
        <div className="flex items-center gap-3 mb-4">
          <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(109, 8, 8, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={20} color="var(--primary-light)" />
          </div>
          <div>
            <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>Hourly Traffic Breakdown</h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              Calculated from actual booking timestamps ({totalBookings} bookings analyzed).
            </p>
          </div>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Time Window</th>
                <th>Bookings</th>
                <th>Traffic Level</th>
                <th>Expected Wait</th>
                <th>Guidance</th>
              </tr>
            </thead>
            <tbody>
              {hourlyStats.map(slot => (
                <tr key={slot.label}>
                  <td style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{slot.label}</td>
                  <td style={{ fontWeight: 600 }}>{loading ? '…' : slot.count}</td>
                  <td>
                    <span className={`badge ${slot.cls}`}>{slot.status}</span>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--warning)' }}>{slot.wait}</td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{slot.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Platform Performance Grid */}
      <div className="grid grid-3 stagger-children">
        <div className="card stat-card">
          <div className="stat-value text-gradient">{loading ? '…' : totalBookings}</div>
          <div className="stat-label">Total Bookings Analyzed</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {loading ? '…' : totalBookings === 0 ? '—' : `${completionRate}%`}
          </div>
          <div className="stat-label">Completion Rate</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--secondary)' }}>
            {loading ? '…' : `${avgWaitAcrossShops} min`}
          </div>
          <div className="stat-label">Average Live Wait Across Shops</div>
        </div>
      </div>
    </div>
  );
}
