'use client';

import { useState, useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { fetchBarberBookings } from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice } from '@/lib/utils';

interface EarningRow {
  date: string;
  customers: number;
  revenue: number;
}

const FALLBACK_EARNINGS: EarningRow[] = [
  { date: 'Today', customers: 12, revenue: 2480 },
  { date: 'Yesterday', customers: 15, revenue: 3100 },
  { date: '2 days ago', customers: 10, revenue: 2000 },
  { date: '3 days ago', customers: 14, revenue: 2850 },
  { date: '4 days ago', customers: 11, revenue: 2200 },
];

export default function BarberEarningsPage() {
  const currentUser = useCurrentUser();
  const barberId = currentUser.barber?.id ?? (isSupabaseConfigured() ? '' : 'barber-1');
  const [earnings, setEarnings] = useState<EarningRow[]>(
    isSupabaseConfigured() ? [] : FALLBACK_EARNINGS
  );

  useEffect(() => {
    if (!barberId || !isSupabaseConfigured()) return;
    let active = true;
    fetchBarberBookings(barberId)
      .then(bookings => {
        if (!active) return;
        const grouped = new Map<string, EarningRow>();
        for (const b of bookings) {
          if (b.status !== 'completed') continue;
          const key = new Date(b.created_at).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
          });
          const cur = grouped.get(key) ?? { date: key, customers: 0, revenue: 0 };
          cur.customers += 1;
          cur.revenue += b.service?.price ?? 0;
          grouped.set(key, cur);
        }
        setEarnings(Array.from(grouped.values()));
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [barberId]);

  const totalRevenue = earnings.reduce((s, e) => s + e.revenue, 0);
  const totalCustomers = earnings.reduce((s, e) => s + e.customers, 0);
  const avgTicket = totalCustomers > 0 ? Math.round(totalRevenue / totalCustomers) : 0;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Earnings</h1>
          <p className="page-subtitle">Track your revenue and performance</p>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card stat-card">
          <div className="stat-value text-gradient">{formatPrice(totalRevenue)}</div>
          <div className="stat-label">Total Revenue</div>
          {!isSupabaseConfigured() && (
            <span className="stat-change stat-change-up mt-2"><ArrowUpRight size={14} /> +15%</span>
          )}
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>{totalCustomers}</div>
          <div className="stat-label">Customers Served</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{formatPrice(avgTicket)}</div>
          <div className="stat-label">Avg. Service Value</div>
        </div>
      </div>

      {earnings.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state-title">No Completed Services Yet</h3>
          <p className="empty-state-description">Complete bookings in Today&apos;s queue to track earnings here.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr><th>Day</th><th>Customers</th><th>Revenue</th></tr>
            </thead>
            <tbody>
              {earnings.map(e => (
                <tr key={e.date}>
                  <td style={{ fontWeight: 600 }}>{e.date}</td>
                  <td>{e.customers}</td>
                  <td style={{ fontWeight: 700 }}>{formatPrice(e.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
