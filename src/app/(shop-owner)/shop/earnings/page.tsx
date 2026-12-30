'use client';

import { useState, useEffect } from 'react';
import { fetchShopBookings } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { useCurrentUser } from '@/lib/use-current-user';
import { formatPrice } from '@/lib/utils';

interface DailyRow {
  date: string;
  total: number;
  online: number;
  walkin: number;
  customers: number;
}

const FALLBACK_DAILY: DailyRow[] = [
  { date: 'Today (Live)', total: 7640, online: 4800, walkin: 2840, customers: 38 },
  { date: 'Yesterday', total: 8900, online: 5400, walkin: 3500, customers: 44 },
];

export default function ShopEarningsPage() {
  const currentUser = useCurrentUser();
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');
  const [rows, setRows] = useState<DailyRow[]>(isSupabaseConfigured() ? [] : FALLBACK_DAILY);

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    let active = true;
    fetchShopBookings(shopId)
      .then(bookings => {
        if (!active) return;
        const map = new Map<string, DailyRow>();
        for (const b of bookings) {
          if (b.status !== 'completed') continue;
          const date = new Date(b.created_at).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
          });
          const cur = map.get(date) ?? { date, total: 0, online: 0, walkin: 0, customers: 0 };
          const price = b.service?.price ?? 0;
          cur.total += price;
          cur.customers += 1;
          if (b.source === 'walkin') cur.walkin += price;
          else cur.online += price;
          map.set(date, cur);
        }
        setRows(Array.from(map.values()));
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [shopId]);

  const totalRevenue = rows.reduce((s, r) => s + r.total, 0);
  const totalOnline = rows.reduce((s, r) => s + r.online, 0);
  const totalWalkin = rows.reduce((s, r) => s + r.walkin, 0);
  const totalCustomers = rows.reduce((s, r) => s + r.customers, 0);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shop Earnings &amp; Financials</h1>
          <p className="page-subtitle">Revenue analytics, online bookings &amp; walk-in splits</p>
        </div>
      </div>

      <div className="grid grid-4 stagger-children mb-8">
        <div className="card stat-card">
          <div className="stat-value text-gradient">{formatPrice(totalRevenue)}</div>
          <div className="stat-label">Total Revenue</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--secondary)' }}>{formatPrice(totalOnline)}</div>
          <div className="stat-label">Online / QR Bookings</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{formatPrice(totalWalkin)}</div>
          <div className="stat-label">Walk-in Bookings</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>{totalCustomers}</div>
          <div className="stat-label">Customers Served</div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Customers</th>
              <th>Online / QR</th>
              <th>Walk-ins</th>
              <th>Total Revenue</th>
              <th>Commission (5%)</th>
              <th>Net Payout</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                  No completed bookings yet.
                </td>
              </tr>
            )}
            {rows.map(row => {
              const commission = Math.round(row.online * 0.05);
              const net = row.total - commission;
              return (
                <tr key={row.date}>
                  <td style={{ fontWeight: 700 }}>{row.date}</td>
                  <td>{row.customers}</td>
                  <td style={{ color: 'var(--secondary)' }}>{formatPrice(row.online)}</td>
                  <td style={{ color: 'var(--warning)' }}>{formatPrice(row.walkin)}</td>
                  <td style={{ fontWeight: 800 }}>{formatPrice(row.total)}</td>
                  <td style={{ color: 'var(--danger)' }}>-{formatPrice(commission)}</td>
                  <td style={{ fontWeight: 800, color: 'var(--success)' }}>{formatPrice(net)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
