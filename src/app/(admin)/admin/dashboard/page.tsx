'use client';

import {
  Store, Users, Scissors, Calendar, DollarSign,
  ArrowUpRight, Activity, CheckCircle2,
  Clock, Star, AlertTriangle
} from 'lucide-react';
import { mockShops } from '@/lib/mock-data';
import { formatPrice, getInitials } from '@/lib/utils';

// Deterministic mock values to avoid hydration mismatches (no Math.random in render)
const MOCK_BOOKINGS = [142, 87, 211, 63, 178, 95, 130, 55];
const MOCK_REVENUE  = [42500, 18900, 61000, 11200, 53700, 22400, 38100, 14600];

export default function AdminDashboardPage() {
  return (
    <div className="admin-dashboard animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Dashboard</h1>
          <p className="page-subtitle">Overview of the entire Mera Number platform</p>
        </div>
        <div className="flex gap-3">
          <select className="input" style={{ width: 'auto' }}>
            <option>Today</option>
            <option>This Week</option>
            <option>This Month</option>
            <option>All Time</option>
          </select>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-4 stagger-children" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(109, 8, 8, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Store size={22} color="var(--primary-light)" />
            </div>
            <span className="stat-change stat-change-up"><ArrowUpRight size={14} /> +5</span>
          </div>
          <div className="stat-value text-gradient">150</div>
          <div className="stat-label">Total Shops</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(117, 125, 111, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={22} color="var(--secondary-light)" />
            </div>
            <span className="stat-change stat-change-up"><ArrowUpRight size={14} /> +234</span>
          </div>
          <div className="stat-value" style={{ color: 'var(--secondary-light)' }}>12,450</div>
          <div className="stat-label">Total Customers</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(93, 140, 102, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={22} color="var(--success)" />
            </div>
            <span className="stat-change stat-change-up"><ArrowUpRight size={14} /> +15%</span>
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>1,847</div>
          <div className="stat-label">Bookings Today</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(253, 203, 110, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={22} color="var(--warning)" />
            </div>
            <span className="stat-change stat-change-up"><ArrowUpRight size={14} /> +22%</span>
          </div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{formatPrice(284500)}</div>
          <div className="stat-label">Platform Revenue</div>
        </div>
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-4 stagger-children" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card" style={{ padding: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <Scissors size={18} color="var(--primary-light)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>487</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Active Barbers</div>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <Activity size={18} color="var(--secondary)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>342</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Active Queues</div>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <Clock size={18} color="var(--warning)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>18 min</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Avg Wait Time</div>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <Star size={18} color="var(--warning)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>4.6</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Avg Platform Rating</div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Top Shops */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3>Top Performing Shops</h3>
            <button className="btn btn-ghost btn-sm">View All</button>
          </div>

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Shop</th>
                  <th>City</th>
                  <th>Rating</th>
                  <th>Bookings</th>
                  <th>Revenue</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {mockShops.map((shop, i) => (
                  <tr key={shop.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar avatar-sm" style={{ fontSize: '10px' }}>
                          {getInitials(shop.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{shop.name}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{shop.address}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)' }}>{shop.city}</td>
                    <td>
                      <div className="flex items-center gap-1" style={{ fontSize: 'var(--text-sm)' }}>
                        <Star size={12} className="star star-filled" />
                        {shop.rating}
                      </div>
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{MOCK_BOOKINGS[i % MOCK_BOOKINGS.length]}</td>
                    <td style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{formatPrice(MOCK_REVENUE[i % MOCK_REVENUE.length])}</td>
                    <td>
                      <span className={`badge ${shop.status === 'approved' ? 'badge-success' : 'badge-warning'}`}>
                        {shop.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Feed */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3>Recent Activity</h3>
          </div>

          <div className="activity-feed">
            {[
              { icon: Store, color: 'var(--primary-light)', text: 'New shop "StyleHub" registered', time: '5 min ago' },
              { icon: Users, color: 'var(--secondary)', text: '45 new customers joined today', time: '30 min ago' },
              { icon: AlertTriangle, color: 'var(--danger)', text: 'Shop "XYZ Barbers" flagged for review', time: '1 hr ago' },
              { icon: CheckCircle2, color: 'var(--success)', text: 'Shop "Metro Cuts" approved', time: '2 hrs ago' },
              { icon: DollarSign, color: 'var(--warning)', text: 'Commission collected: ₹12,500', time: '3 hrs ago' },
              { icon: Scissors, color: 'var(--info)', text: '3 new barbers added to "Urban Styles"', time: '4 hrs ago' },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="activity-item">
                  <div className="activity-icon" style={{ color: item.color }}>
                    <Icon size={16} />
                  </div>
                  <div className="activity-content">
                    <div style={{ fontSize: 'var(--text-sm)' }}>{item.text}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{item.time}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pending Approvals */}
          <div className="flex justify-between items-center mb-4" style={{ marginTop: 'var(--space-8)' }}>
            <h3>
              <AlertTriangle size={16} style={{ color: 'var(--warning)', marginRight: 'var(--space-2)' }} />
              Pending Approvals
            </h3>
            <span className="badge badge-warning">3</span>
          </div>

          {[
            { name: 'StyleHub Salon', city: 'Mumbai', date: '2 days ago' },
            { name: 'King Cuts', city: 'Delhi', date: '3 days ago' },
            { name: 'Fresh Fades', city: 'Bangalore', date: '5 days ago' },
          ].map((shop, i) => (
            <div key={i} className="card" style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
              <div className="flex justify-between items-center">
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{shop.name}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{shop.city} • Applied {shop.date}</div>
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-success btn-sm">Approve</button>
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }}>Reject</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .dashboard-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: var(--space-8);
        }

        .activity-feed {
          display: flex;
          flex-direction: column;
        }

        .activity-item {
          display: flex;
          gap: var(--space-3);
          padding: var(--space-3) 0;
          border-bottom: 1px solid var(--border-light);
        }

        .activity-item:last-child {
          border-bottom: none;
        }

        .activity-icon {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-md);
          background: var(--bg-surface);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .activity-content {
          flex: 1;
        }

        @media (max-width: 1024px) {
          .dashboard-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
