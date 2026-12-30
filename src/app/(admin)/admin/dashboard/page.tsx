'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Store, Users, Scissors, Calendar, DollarSign,
  Activity, CheckCircle2, Clock, Star, AlertTriangle
} from 'lucide-react';
import { mockShops, mockBarbers } from '@/lib/mock-data';
import { fetchAdminAnalyticsSnapshot, updateShopRecord } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice, formatRelativeTime, getInitials } from '@/lib/utils';
import type { ShopWithDistance, BarberWithStatus, Booking } from '@/types';

type TimeRange = 'today' | 'week' | 'month' | 'all';

function isWithinRange(iso: string, range: TimeRange): boolean {
  if (range === 'all') return true;
  const ts = new Date(iso).getTime();
  const now = new Date();
  if (range === 'today') {
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return ts >= startOfDay;
  }
  const days = range === 'week' ? 7 : 30;
  return ts >= now.getTime() - days * 86400000;
}

export default function AdminDashboardPage() {
  const [range, setRange] = useState<TimeRange>('all');
  const [shops, setShops] = useState<ShopWithDistance[]>(isSupabaseConfigured() ? [] : mockShops);
  const [barbers, setBarbers] = useState<BarberWithStatus[]>(isSupabaseConfigured() ? [] : mockBarbers);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [loading, setLoading] = useState(isSupabaseConfigured());
  const [actionBusy, setActionBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchAdminAnalyticsSnapshot()
      .then(data => {
        if (!active) return;
        setShops(data.shops);
        setBarbers(data.barbers);
        setBookings(data.bookings);
        setCustomerCount(data.customers.length);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredBookings = useMemo(
    () => bookings.filter(b => isWithinRange(b.created_at, range)),
    [bookings, range]
  );

  const completedRevenue = useMemo(
    () =>
      filteredBookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + (b.service?.price ?? 0), 0),
    [filteredBookings]
  );

  const activeBarbersCount = useMemo(
    () => barbers.filter(b => b.is_available && !b.is_on_leave).length,
    [barbers]
  );

  const totalQueueLength = useMemo(
    () => shops.reduce((sum, s) => sum + s.queue_length, 0),
    [shops]
  );

  const avgWaitMinutes = useMemo(() => {
    if (shops.length === 0) return 0;
    return Math.round(shops.reduce((sum, s) => sum + s.current_wait_minutes, 0) / shops.length);
  }, [shops]);

  const avgRating = useMemo(() => {
    const rated = shops.filter(s => s.rating > 0);
    if (rated.length === 0) return 0;
    return Number((rated.reduce((sum, s) => sum + Number(s.rating), 0) / rated.length).toFixed(1));
  }, [shops]);

  const topShops = useMemo(() => {
    const statsByShop = new Map<string, { bookings: number; revenue: number }>();
    for (const b of filteredBookings) {
      const cur = statsByShop.get(b.shop_id) ?? { bookings: 0, revenue: 0 };
      cur.bookings += 1;
      if (b.status === 'completed') cur.revenue += b.service?.price ?? 0;
      statsByShop.set(b.shop_id, cur);
    }

    return shops
      .map(shop => {
        const s = statsByShop.get(shop.id) ?? { bookings: 0, revenue: 0 };
        return { ...shop, bookingCount: s.bookings, revenue: s.revenue };
      })
      .sort((a, b) => b.revenue - a.revenue || b.bookingCount - a.bookingCount)
      .slice(0, 6);
  }, [shops, filteredBookings]);

  const pendingShops = useMemo(
    () => shops.filter(s => s.status === 'pending'),
    [shops]
  );

  const recentActivity = useMemo(() => {
    const items: { icon: typeof Store; color: string; text: string; time: string; ts: number }[] = [];

    for (const s of shops.slice(0, 4)) {
      items.push({
        icon: s.status === 'approved' ? CheckCircle2 : Store,
        color: s.status === 'approved' ? 'var(--success)' : 'var(--warning)',
        text: `Shop "${s.name}" (${s.status})`,
        time: formatRelativeTime(s.created_at),
        ts: new Date(s.created_at).getTime(),
      });
    }

    for (const b of bookings.slice(0, 4)) {
      items.push({
        icon: b.status === 'completed' ? DollarSign : Calendar,
        color: b.status === 'completed' ? 'var(--success)' : 'var(--secondary-light)',
        text: `Token #${b.token_number} — ${b.customer_name} (${b.status.replace('_', ' ')})`,
        time: formatRelativeTime(b.created_at),
        ts: new Date(b.created_at).getTime(),
      });
    }

    return items.sort((a, b) => b.ts - a.ts).slice(0, 6);
  }, [shops, bookings]);

  const handleShopDecision = async (shopId: string, nextStatus: 'approved' | 'suspended') => {
    setActionBusy(shopId);
    try {
      await updateShopRecord(shopId, { status: nextStatus });
      setShops(prev => prev.map(s => (s.id === shopId ? { ...s, status: nextStatus } : s)));
    } catch (err) {
      console.error('Failed to update shop status', err);
    } finally {
      setActionBusy(null);
    }
  };

  return (
    <div className="admin-dashboard animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Dashboard</h1>
          <p className="page-subtitle">Live overview of the entire Mera Number platform</p>
        </div>
        <div className="flex gap-3">
          <select
            className="input"
            style={{ width: 'auto' }}
            value={range}
            onChange={e => setRange(e.target.value as TimeRange)}
          >
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="all">All Time</option>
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
          </div>
          <div className="stat-value text-gradient">{loading ? '…' : shops.length}</div>
          <div className="stat-label">Total Shops</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(117, 125, 111, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={22} color="var(--secondary-light)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--secondary-light)' }}>{loading ? '…' : customerCount}</div>
          <div className="stat-label">Registered Customers</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(93, 140, 102, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={22} color="var(--success)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{loading ? '…' : filteredBookings.length}</div>
          <div className="stat-label">Bookings ({range === 'all' ? 'All Time' : range === 'today' ? 'Today' : range === 'week' ? '7d' : '30d'})</div>
        </div>

        <div className="card stat-card">
          <div className="flex justify-between items-start mb-4">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'rgba(253, 203, 110, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={22} color="var(--warning)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{loading ? '…' : formatPrice(completedRevenue)}</div>
          <div className="stat-label">Completed GMV</div>
        </div>
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-4 stagger-children" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card" style={{ padding: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <Scissors size={18} color="var(--primary-light)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>{activeBarbersCount}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Active Barbers</div>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <Activity size={18} color="var(--secondary)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>{totalQueueLength}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Active Queue Entries</div>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <Clock size={18} color="var(--warning)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>{avgWaitMinutes} min</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Avg Wait Time</div>
            </div>
          </div>
        </div>
        <div className="card" style={{ padding: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <Star size={18} color="var(--warning)" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>{avgRating || '—'}</div>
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
            <Link href="/admin/shops" className="btn btn-ghost btn-sm">View All</Link>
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
                {topShops.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                      {loading ? 'Loading shops…' : 'No shops found yet.'}
                    </td>
                  </tr>
                )}
                {topShops.map(shop => (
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
                        {shop.rating || '—'}
                      </div>
                    </td>
                    <td style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{shop.bookingCount}</td>
                    <td style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{formatPrice(shop.revenue)}</td>
                    <td>
                      <span className={`badge ${shop.status === 'approved' ? 'badge-success' : shop.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                        {shop.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Feed + Pending Approvals */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3>Recent Activity</h3>
          </div>

          <div className="activity-feed">
            {recentActivity.length === 0 && (
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', padding: 'var(--space-4) 0' }}>
                No activity recorded yet.
              </div>
            )}
            {recentActivity.map((item, i) => {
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
            <span className="badge badge-warning">{pendingShops.length}</span>
          </div>

          {pendingShops.length === 0 ? (
            <div className="card" style={{ padding: 'var(--space-4)', textAlign: 'center', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
              All caught up — no shops awaiting approval.
            </div>
          ) : (
            pendingShops.map(shop => (
              <div key={shop.id} className="card" style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
                <div className="flex justify-between items-center gap-3">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{shop.name}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {shop.city} • Applied {formatRelativeTime(shop.created_at)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      disabled={actionBusy === shop.id}
                      onClick={() => handleShopDecision(shop.id, 'approved')}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ color: 'var(--danger)' }}
                      disabled={actionBusy === shop.id}
                      onClick={() => handleShopDecision(shop.id, 'suspended')}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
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
