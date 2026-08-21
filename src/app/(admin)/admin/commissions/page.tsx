'use client';

import { DollarSign, ArrowUpRight, CheckCircle2, Store } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function AdminCommissionsPage() {
  const shopPayouts = [
    { shop: 'Royal Cuts Salon', bookings: 124, grossRevenue: 24800, commissionRate: 5, commissionAmount: 1240, netPayout: 23560, status: 'paid' },
    { shop: 'Urban Barbershop', bookings: 198, grossRevenue: 49500, commissionRate: 5, commissionAmount: 2475, netPayout: 47025, status: 'paid' },
    { shop: 'Classic Barbers', bookings: 86, grossRevenue: 12900, commissionRate: 5, commissionAmount: 645, netPayout: 12255, status: 'pending' },
    { shop: 'Blade & Brush Studio', bookings: 62, grossRevenue: 18600, commissionRate: 5, commissionAmount: 930, netPayout: 17670, status: 'paid' },
    { shop: 'The Gentleman\'s Den', bookings: 145, grossRevenue: 36250, commissionRate: 5, commissionAmount: 1812, netPayout: 34438, status: 'pending' },
  ];

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Commissions & Monetization</h1>
          <p className="page-subtitle">Track shop commissions, payout schedules, and platform monetization</p>
        </div>
      </div>

      <div className="grid grid-3 stagger-children mb-8">
        <div className="card stat-card">
          <div className="stat-value text-gradient">{formatPrice(142050)}</div>
          <div className="stat-label">Gross GMV (Month)</div>
          <span className="stat-change stat-change-up mt-2"><ArrowUpRight size={14} /> +28% MoM</span>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{formatPrice(7102)}</div>
          <div className="stat-label">Platform Take-Rate (5%)</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>{formatPrice(134948)}</div>
          <div className="stat-label">Net Distributed to Shops</div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Partner Shop</th>
              <th>Bookings</th>
              <th>Gross GMV</th>
              <th>Commission Rate</th>
              <th>Commission Earned</th>
              <th>Net Shop Payout</th>
              <th>Payout Status</th>
            </tr>
          </thead>
          <tbody>
            {shopPayouts.map((p, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 700 }}>{p.shop}</td>
                <td>{p.bookings}</td>
                <td>{formatPrice(p.grossRevenue)}</td>
                <td>{p.commissionRate}%</td>
                <td style={{ fontWeight: 700, color: 'var(--warning)' }}>{formatPrice(p.commissionAmount)}</td>
                <td style={{ fontWeight: 700, color: 'var(--success)' }}>{formatPrice(p.netPayout)}</td>
                <td>
                  <span className={`badge ${p.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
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
