'use client';
import { DollarSign, TrendingUp, ArrowUpRight } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function BarberEarningsPage() {
  const earnings = [
    { date: 'Today', customers: 12, revenue: 2480, tip: 180 },
    { date: 'Yesterday', customers: 15, revenue: 3100, tip: 220 },
    { date: '2 days ago', customers: 10, revenue: 2000, tip: 100 },
    { date: '3 days ago', customers: 14, revenue: 2850, tip: 200 },
    { date: '4 days ago', customers: 11, revenue: 2200, tip: 150 },
  ];

  return (
    <div className="animate-fadeIn">
      <div className="page-header"><div><h1 className="page-title">My Earnings</h1><p className="page-subtitle">Track your revenue and performance</p></div></div>

      <div className="grid grid-3" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card stat-card">
          <div className="stat-value text-gradient">{formatPrice(12630)}</div>
          <div className="stat-label">This Week</div>
          <span className="stat-change stat-change-up mt-2"><ArrowUpRight size={14} /> +15%</span>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>62</div>
          <div className="stat-label">Customers Served</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{formatPrice(850)}</div>
          <div className="stat-label">Tips Received</div>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr><th>Day</th><th>Customers</th><th>Revenue</th><th>Tips</th><th>Total</th></tr>
          </thead>
          <tbody>
            {earnings.map((e, i) => (
              <tr key={i}>
                <td style={{ fontWeight: 600 }}>{e.date}</td>
                <td>{e.customers}</td>
                <td>{formatPrice(e.revenue)}</td>
                <td style={{ color: 'var(--success)' }}>{formatPrice(e.tip)}</td>
                <td style={{ fontWeight: 700 }}>{formatPrice(e.revenue + e.tip)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
