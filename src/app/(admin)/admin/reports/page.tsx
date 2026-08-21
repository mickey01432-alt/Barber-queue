'use client';

import { BarChart3, TrendingUp, Clock, Calendar, Zap, AlertCircle, ArrowUpRight } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function AdminReportsPage() {
  const busyPredictions = [
    { timeSlot: '09:00 AM – 11:00 AM', status: 'Low Traffic', wait: '5–10 min wait', recommendation: 'Best time for quick walk-ins', cls: 'badge-success' },
    { timeSlot: '11:00 AM – 02:00 PM', status: 'Moderate', wait: '15–25 min wait', recommendation: 'Typical morning rush', cls: 'badge-info' },
    { timeSlot: '02:00 PM – 04:00 PM', status: 'Low Traffic', wait: '5–12 min wait', recommendation: 'Ideal afternoon haircut window', cls: 'badge-success' },
    { timeSlot: '04:00 PM – 06:00 PM', status: 'Moderate to High', wait: '25–35 min wait', recommendation: 'Evening buildup begins', cls: 'badge-warning' },
    { timeSlot: '06:00 PM – 08:30 PM', status: 'Peak Rush', wait: '35–50 min wait', recommendation: 'High queue congestion — encourage pre-booking', cls: 'badge-danger' },
  ];

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Analytics & Busy-Time Predictions</h1>
          <p className="page-subtitle">Historical queue modeling, traffic estimation & operational throughput</p>
        </div>
      </div>

      {/* PRD Section 12: Busy-Time Prediction Module */}
      <div className="card card-solid mb-8" style={{ padding: 'var(--space-6)' }}>
        <div className="flex items-center gap-3 mb-4">
          <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(108, 92, 231, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={20} color="var(--primary-light)" />
          </div>
          <div>
            <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>AI Busy-Time Hourly Predictions (PRD Section 12)</h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              Trained on historical booking timestamps, service durations, and shop footfall trends.
            </p>
          </div>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Time Window</th>
                <th>Predicted Traffic</th>
                <th>Expected Wait Time</th>
                <th>Platform Guidance Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {busyPredictions.map((slot, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{slot.timeSlot}</td>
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

      {/* Monthly Platform Performance Grid */}
      <div className="grid grid-3 stagger-children">
        <div className="card stat-card">
          <div className="stat-value text-gradient">42,850</div>
          <div className="stat-label">Total Monthly Bookings</div>
          <span className="stat-change stat-change-up mt-2"><ArrowUpRight size={14} /> +24% MoM</span>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--success)' }}>94.2%</div>
          <div className="stat-label">On-Time Arrival Accuracy</div>
          <span className="stat-change stat-change-up mt-2"><ArrowUpRight size={14} /> +3.1%</span>
        </div>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--secondary)' }}>18.4 min</div>
          <div className="stat-label">Average Wait Time Across Shops</div>
        </div>
      </div>
    </div>
  );
}
