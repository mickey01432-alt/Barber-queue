'use client';

import {
  Users, Clock, CheckCircle2, XCircle, DollarSign, TrendingUp,
  Scissors, Calendar, Star, ArrowUpRight, ArrowDownRight, AlertTriangle
} from 'lucide-react';
import { mockDashboardStats, mockQueueEntries, mockBarbers, mockServices } from '@/lib/mock-data';
import { formatPrice, formatTime, getInitials } from '@/lib/utils';

export default function ShopDashboardPage() {
  const stats = mockDashboardStats;

  return (
    <div className="shop-dashboard animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Shop Dashboard</h1>
          <p className="page-subtitle">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-4 stagger-children" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(0, 206, 201, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={22} color="var(--secondary)" />
            </div>
            <span className="stat-change stat-change-up"><ArrowUpRight size={14} /> +12%</span>
          </div>
          <div className="stat-value" style={{ color: 'var(--secondary)' }}>{stats.total_customers}</div>
          <div className="stat-label">Total Customers</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(0, 184, 148, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={22} color="var(--success)" />
            </div>
            <span className="stat-change stat-change-up"><ArrowUpRight size={14} /> +8%</span>
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.attended_customers}</div>
          <div className="stat-label">Completed</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(253, 203, 110, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={22} color="var(--warning)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.pending_appointments}</div>
          <div className="stat-label">Pending Appointments</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(108, 92, 231, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={22} color="var(--primary-light)" />
            </div>
            <span className="stat-change stat-change-up"><ArrowUpRight size={14} /> +18%</span>
          </div>
          <div className="stat-value text-gradient">{formatPrice(stats.today_revenue)}</div>
          <div className="stat-label">Today&apos;s Revenue</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Live Queue */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3>
              <span className="status-dot status-dot-online status-dot-pulse" style={{ marginRight: 'var(--space-2)' }}></span>
              Live Queue
            </h3>
            <span className="badge badge-info">{mockQueueEntries.length} in queue</span>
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
                {mockQueueEntries.map(entry => (
                  <tr key={entry.id}>
                    <td>
                      <span className="token" style={{ fontSize: 'var(--text-xs)' }}>
                        #{entry.booking?.token_number}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="avatar avatar-xs">{getInitials(entry.booking?.customer_name || '')}</div>
                        <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{entry.booking?.customer_name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)' }}>
                      {mockServices.find(s => s.id === entry.booking?.service_id)?.name}
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)' }}>
                      {mockBarbers.find(b => b.id === entry.barber_id)?.display_name}
                    </td>
                    <td>
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--warning)', fontWeight: 600 }}>
                        ~{entry.estimated_wait_minutes}m
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        entry.status === 'in_service' ? 'badge-success' :
                        entry.status === 'waiting' ? 'badge-warning' : 'badge-info'
                      }`}>
                        {entry.status === 'in_service' ? 'Serving' : 'Waiting'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Barber Status */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3>Barber Status</h3>
            <span className="badge badge-success">{stats.active_barbers} active</span>
          </div>

          <div className="barber-status-list">
            {mockBarbers.map(barber => {
              const statusColor = barber.barber_status?.status === 'serving' ? 'var(--success)' :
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

          {/* No-shows */}
          <div className="flex justify-between items-center mb-4" style={{ marginTop: 'var(--space-8)' }}>
            <h3>
              <AlertTriangle size={16} style={{ color: 'var(--danger)', marginRight: 'var(--space-2)' }} />
              No-Shows Today
            </h3>
            <span className="badge badge-danger">{stats.no_show_customers}</span>
          </div>

          <div className="card" style={{ padding: 'var(--space-4)', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
              {stats.no_show_customers} customers didn&apos;t show up today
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
