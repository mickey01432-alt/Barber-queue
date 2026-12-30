'use client';

import { useState, useEffect, useMemo } from 'react';
import { fetchAdminAnalyticsSnapshot, AdminCommissionRecord } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice } from '@/lib/utils';
import type { ShopWithDistance, Booking } from '@/types';

const DEFAULT_RATE = 5;

interface PayoutRow {
  shopId: string;
  shop: string;
  bookings: number;
  grossRevenue: number;
  commissionRate: number;
  commissionAmount: number;
  netPayout: number;
  status: 'collected' | 'pending' | 'waived';
}

const FALLBACK_PAYOUTS: PayoutRow[] = [
  { shopId: 'shop-1', shop: 'Royal Cuts Salon', bookings: 124, grossRevenue: 24800, commissionRate: 5, commissionAmount: 1240, netPayout: 23560, status: 'collected' },
  { shopId: 'shop-2', shop: 'Urban Barbershop', bookings: 198, grossRevenue: 49500, commissionRate: 5, commissionAmount: 2475, netPayout: 47025, status: 'collected' },
  { shopId: 'shop-3', shop: 'Classic Barbers', bookings: 86, grossRevenue: 12900, commissionRate: 5, commissionAmount: 645, netPayout: 12255, status: 'pending' },
];

export default function AdminCommissionsPage() {
  const [shops, setShops] = useState<ShopWithDistance[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [commissions, setCommissions] = useState<AdminCommissionRecord[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured());

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchAdminAnalyticsSnapshot()
      .then(data => {
        if (!active) return;
        setShops(data.shops);
        setBookings(data.bookings);
        setCommissions(data.commissions);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const payouts: PayoutRow[] = useMemo(() => {
    if (!isSupabaseConfigured()) return FALLBACK_PAYOUTS;

    const shopMap = new Map(shops.map(s => [s.id, s.name]));
    const commByShop = new Map<string, AdminCommissionRecord[]>();
    for (const c of commissions) {
      const arr = commByShop.get(c.shop_id) ?? [];
      arr.push(c);
      commByShop.set(c.shop_id, arr);
    }

    const byShop = new Map<string, { bookings: number; gross: number; onlineGross: number }>();
    for (const b of bookings) {
      if (b.status !== 'completed') continue;
      const cur = byShop.get(b.shop_id) ?? { bookings: 0, gross: 0, onlineGross: 0 };
      const price = b.service?.price ?? 0;
      cur.bookings += 1;
      cur.gross += price;
      if (b.source !== 'walkin') cur.onlineGross += price;
      byShop.set(b.shop_id, cur);
    }

    return Array.from(byShop.entries())
      .map(([shopId, stat]) => {
        const shopComms = commByShop.get(shopId) ?? [];
        const recordedAmount = shopComms.reduce((s, c) => s + Number(c.amount), 0);
        const commissionAmount =
          shopComms.length > 0
            ? Math.round(recordedAmount)
            : Math.round(stat.onlineGross * (DEFAULT_RATE / 100));
        const hasPending = shopComms.length === 0 || shopComms.some(c => c.status === 'pending');

        return {
          shopId,
          shop: shopMap.get(shopId) ?? 'Shop',
          bookings: stat.bookings,
          grossRevenue: stat.gross,
          commissionRate: DEFAULT_RATE,
          commissionAmount,
          netPayout: stat.gross - commissionAmount,
          status: hasPending ? ('pending' as const) : ('collected' as const),
        };
      })
      .sort((a, b) => b.grossRevenue - a.grossRevenue);
  }, [shops, bookings, commissions]);

  const totalGmv = payouts.reduce((s, p) => s + p.grossRevenue, 0);
  const totalCommission = payouts.reduce((s, p) => s + p.commissionAmount, 0);
  const totalNet = payouts.reduce((s, p) => s + p.netPayout, 0);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Commissions &amp; Monetization</h1>
          <p className="page-subtitle">Live commission tracking derived from completed online &amp; QR bookings</p>
        </div>
      </div>

      <div className="grid grid-3 stagger-children mb-8">
        <div className="card stat-card">
          <div className="stat-value text-gradient">{loading ? '…' : formatPrice(totalGmv)}</div>
          <div className="stat-label">Completed Gross GMV</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{loading ? '…' : formatPrice(totalCommission)}</div>
          <div className="stat-label">Platform Commission ({DEFAULT_RATE}% online/QR)</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>{loading ? '…' : formatPrice(totalNet)}</div>
          <div className="stat-label">Net Shop Payouts</div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Partner Shop</th>
              <th>Completed Bookings</th>
              <th>Gross GMV</th>
              <th>Rate</th>
              <th>Commission Earned</th>
              <th>Net Shop Payout</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {payouts.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                  {loading ? 'Loading commissions…' : 'No completed bookings yet — commissions will appear automatically once services are completed.'}
                </td>
              </tr>
            )}
            {payouts.map(p => (
              <tr key={p.shopId}>
                <td style={{ fontWeight: 700 }}>{p.shop}</td>
                <td>{p.bookings}</td>
                <td>{formatPrice(p.grossRevenue)}</td>
                <td>{p.commissionRate}%</td>
                <td style={{ fontWeight: 700, color: 'var(--warning)' }}>{formatPrice(p.commissionAmount)}</td>
                <td style={{ fontWeight: 700, color: 'var(--success)' }}>{formatPrice(p.netPayout)}</td>
                <td>
                  <span className={`badge ${p.status === 'collected' ? 'badge-success' : 'badge-warning'}`}>
                    {p.status.toUpperCase()}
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
