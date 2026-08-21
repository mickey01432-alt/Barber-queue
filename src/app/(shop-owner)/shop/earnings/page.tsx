'use client';

import { DollarSign, TrendingUp, Users, Calendar, ArrowUpRight, ArrowDownRight, Scissors } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function ShopEarningsPage() {
  const dailyBreakdown = [
    { date: 'Today (Live)', total: 7640, online: 4800, walkin: 2840, customers: 38 },
    { date: 'Yesterday', total: 8900, online: 5400, walkin: 3500, customers: 44 },
    { date: 'Aug 17', total: 6800, online: 4100, walkin: 2700, customers: 33 },
    { date: 'Aug 16', total: 9400, online: 6200, walkin: 3200, customers: 47 },
    { date: 'Aug 15 (Holiday)', total: 11200, online: 7800, walkin: 3400, customers: 56 },
    { date: 'Aug 14', total: 7100, online: 4300, walkin: 2800, customers: 35 },
    { date: 'Aug 13', total: 6400, online: 3900, walkin: 2500, customers: 31 },
  ];

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shop Earnings & Financials</h1>
          <p className="page-subtitle">Revenue analytics, online booking commissions & walk-in splits</p>
        </div>
      </div>

      <div className="grid grid-4 stagger-children mb-8">
        <div className="card stat-card">
          <div className="stat-value text-gradient">{formatPrice(57440)}</div>
          <div className="stat-label">This Week Revenue</div>
          <span className="stat-change stat-change-up mt-2"><ArrowUpRight size={14} /> +14% vs last week</span>
        </div>

        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--secondary)' }}>{formatPrice(36500)}</div>
          <div className="stat-label">Online Bookings (63%)</div>
        </div>

        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{formatPrice(20940)}</div>
          <div className="stat-label">Walk-in Bookings (37%)</div>
        </div>

        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>284</div>
          <div className="stat-label">Total Customers Served</div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Customers</th>
              <th>Online Bookings</th>
              <th>Walk-ins</th>
              <th>Total Revenue</th>
              <th>Platform Commission (5%)</th>
              <th>Net Payout</th>
            </tr>
          </thead>
          <tbody>
            {dailyBreakdown.map((row, idx) => {
              const commission = Math.round(row.online * 0.05);
              const net = row.total - commission;
              return (
                <tr key={idx}>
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
