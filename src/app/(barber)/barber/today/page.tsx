'use client';

import { useState } from 'react';
import {
  Users, Clock, CheckCircle2, XCircle, AlertTriangle, Play, Square,
  Coffee, Scissors, DollarSign, TrendingUp, Zap, ArrowRight, Phone,
  SkipForward
} from 'lucide-react';
import { mockQueueEntries, mockBarbers, mockServices, mockMissedTokens, mockDashboardStats } from '@/lib/mock-data';
import { formatTime, formatDuration, formatPrice, cn, getInitials } from '@/lib/utils';

export default function BarberTodayPage() {
  const [currentlyServing, setCurrentlyServing] = useState(mockQueueEntries[0]);
  const [queue, setQueue] = useState(mockQueueEntries.filter(q => q.status === 'waiting'));
  const [completedCount, setCompletedCount] = useState(12);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);

  const handleCompleteService = () => {
    setCompletedCount(prev => prev + 1);
    if (queue.length > 0) {
      setCurrentlyServing({ ...queue[0], status: 'in_service' });
      setQueue(prev => prev.slice(1));
    } else {
      setCurrentlyServing(null as any);
    }
  };

  const handleMissToken = () => {
    if (queue.length > 0) {
      setCurrentlyServing({ ...queue[0], status: 'in_service' });
      setQueue(prev => prev.slice(1));
    }
  };

  return (
    <div className="barber-today">
      <div className="page-header">
        <div>
          <h1 className="page-title">Today&apos;s Overview</h1>
          <p className="page-subtitle">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className={cn('btn', isOnBreak ? 'btn-success' : 'btn-outline')}
            onClick={() => setIsOnBreak(!isOnBreak)}
          >
            <Coffee size={16} />
            {isOnBreak ? 'End Break' : 'Take Break'}
          </button>
        </div>
      </div>

      {/* Break Banner */}
      {isOnBreak && (
        <div className="break-banner animate-fadeIn">
          <Coffee size={20} />
          <div>
            <strong>You&apos;re on break</strong>
            <span style={{ opacity: 0.8 }}> — Queue is paused. Customers are notified.</span>
          </div>
          <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: 'none', marginLeft: 'auto' }} onClick={() => setIsOnBreak(false)}>
            End Break
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-4 stagger-children" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(0, 206, 201, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20} color="var(--secondary)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--secondary)' }}>{queue.length}</div>
          <div className="stat-label">In Queue</div>
        </div>

        <div className="card stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(0, 184, 148, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={20} color="var(--success)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{completedCount}</div>
          <div className="stat-label">Completed</div>
        </div>

        <div className="card stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(253, 203, 110, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={20} color="var(--warning)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>2</div>
          <div className="stat-label">Appointments</div>
        </div>

        <div className="card stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(108, 92, 231, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={20} color="var(--primary-light)" />
            </div>
          </div>
          <div className="stat-value text-gradient">₹2,480</div>
          <div className="stat-label">Today&apos;s Earnings</div>
        </div>
      </div>

      <div className="today-grid">
        {/* Currently Serving */}
        <div className="today-main">
          <h3 style={{ marginBottom: 'var(--space-4)' }}>
            <span className="status-dot status-dot-online status-dot-pulse" style={{ marginRight: 'var(--space-2)' }}></span>
            Currently Serving
          </h3>

          {currentlyServing ? (
            <div className="card card-highlight serving-card">
              <div className="serving-header">
                <div className="flex items-center gap-4">
                  <div className="queue-position queue-position-serving">
                    {String(currentlyServing.position).padStart(2, '0')}
                  </div>
                  <div>
                    <h4>{currentlyServing.booking?.customer_name}</h4>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                      Token #{currentlyServing.booking?.token_number}
                    </p>
                  </div>
                </div>
                <span className="badge badge-success">In Service</span>
              </div>

              <div className="serving-details">
                <div className="serving-detail">
                  <Scissors size={14} />
                  <span>{mockServices.find(s => s.id === currentlyServing.booking?.service_id)?.name || 'Haircut + Beard'}</span>
                </div>
                <div className="serving-detail">
                  <Clock size={14} />
                  <span>Started {formatTime(currentlyServing.started_at || new Date().toISOString())}</span>
                </div>
                <div className="serving-detail">
                  <Phone size={14} />
                  <span>{currentlyServing.booking?.customer_phone}</span>
                </div>
                <div className="serving-detail">
                  <span className="badge badge-info" style={{ fontSize: '10px' }}>{currentlyServing.booking?.source?.toUpperCase()}</span>
                </div>
              </div>

              <div className="serving-timer">
                <Clock size={16} />
                <span>Service time: <strong>15 min</strong> / 30 min</span>
                <div className="progress" style={{ flex: 1 }}>
                  <div className="progress-bar" style={{ width: '50%' }}></div>
                </div>
              </div>

              <div className="serving-actions">
                <button className="btn btn-success btn-lg" style={{ flex: 2 }} onClick={handleCompleteService}>
                  <CheckCircle2 size={18} />
                  Complete Service
                </button>
                <button className="btn btn-outline btn-lg" onClick={handleMissToken}>
                  <SkipForward size={18} />
                  Skip
                </button>
              </div>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 'var(--space-10)' }}>
              <Scissors size={40} style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }} />
              <h4 style={{ marginBottom: 'var(--space-2)' }}>No One Being Served</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                Start serving the next customer in queue.
              </p>
              {queue.length > 0 && (
                <button className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
                  <Play size={16} />
                  Start Next ({queue[0].booking?.customer_name})
                </button>
              )}
            </div>
          )}

          {/* Queue */}
          <h3 style={{ marginTop: 'var(--space-8)', marginBottom: 'var(--space-4)' }}>
            Waiting Queue ({queue.length})
          </h3>

          <div className="queue-list">
            {queue.map((entry, i) => (
              <div key={entry.id} className="card queue-item">
                <div className="qi-main">
                  <div className="queue-position queue-position-waiting">
                    {String(entry.position).padStart(2, '0')}
                  </div>
                  <div className="qi-info">
                    <div style={{ fontWeight: 600 }}>{entry.booking?.customer_name}</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                      {mockServices.find(s => s.id === entry.booking?.service_id)?.name} • 
                      Token #{entry.booking?.token_number}
                    </div>
                  </div>
                  <div className="qi-meta">
                    <span className="badge badge-warning">~{entry.estimated_wait_minutes} min</span>
                    <span className="badge" style={{
                      background: entry.booking?.source === 'walkin' ? 'rgba(253, 203, 110, 0.15)' : 'rgba(108, 92, 231, 0.15)',
                      color: entry.booking?.source === 'walkin' ? 'var(--warning)' : 'var(--primary-light)',
                      border: 'none', fontSize: '10px'
                    }}>
                      {entry.booking?.source?.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="qi-actions">
                  <button className="btn btn-ghost btn-sm">
                    <Phone size={14} />
                  </button>
                  <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }}>
                    <XCircle size={14} />
                  </button>
                </div>
              </div>
            ))}

            {queue.length === 0 && (
              <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                <div className="empty-state-icon"><Users size={32} /></div>
                <h4 className="empty-state-title">Queue Empty</h4>
                <p className="empty-state-description">No customers waiting. Take a break!</p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Missed + Upcoming */}
        <div className="today-sidebar">
          {/* Missed Tokens */}
          <h3 style={{ marginBottom: 'var(--space-4)' }}>
            <AlertTriangle size={16} style={{ color: 'var(--danger)', marginRight: 'var(--space-2)' }} />
            Missed Tokens ({mockMissedTokens.length})
          </h3>
          <div className="missed-list">
            {mockMissedTokens.map(mt => (
              <div key={mt.id} className="card missed-card">
                <div className="flex items-center gap-3">
                  <div className="queue-position" style={{ width: 40, height: 40, fontSize: 'var(--text-sm)', background: 'var(--danger-bg)', color: 'var(--danger)' }}>
                    #{mt.booking?.token_number}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{mt.booking?.customer_name}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      Missed {formatTime(mt.missed_at)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2" style={{ marginTop: 'var(--space-3)' }}>
                  <button className="btn btn-sm btn-outline" style={{ flex: 1 }}>
                    Serve Later
                  </button>
                  <button className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }}>
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Walk-in Entry */}
          <h3 style={{ marginTop: 'var(--space-8)', marginBottom: 'var(--space-4)' }}>
            <Zap size={16} style={{ color: 'var(--warning)', marginRight: 'var(--space-2)' }} />
            Add Walk-in
          </h3>
          <div className="card walkin-card">
            <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
              <input className="input" placeholder="Customer name" />
            </div>
            <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
              <input className="input" placeholder="Phone number" />
            </div>
            <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
              <select className="input">
                <option>Select service</option>
                {mockServices.map(s => (
                  <option key={s.id} value={s.id}>{s.icon} {s.name} — {formatPrice(s.price)}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }}>
              <Users size={16} />
              Add to Queue
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .barber-today {
          animation: fadeIn var(--transition-base) ease-out;
        }

        .break-banner {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-4) var(--space-6);
          background: var(--warning);
          color: var(--text-inverse);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-6);
          font-size: var(--text-sm);
        }

        .today-grid {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: var(--space-8);
        }

        .serving-card {
          padding: var(--space-6);
        }

        .serving-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-5);
        }

        .serving-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-3);
          margin-bottom: var(--space-5);
        }

        .serving-detail {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .serving-timer {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3);
          background: var(--bg-surface);
          border-radius: var(--radius-md);
          font-size: var(--text-sm);
          color: var(--text-secondary);
          margin-bottom: var(--space-5);
        }

        .serving-actions {
          display: flex;
          gap: var(--space-3);
        }

        .queue-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .queue-item {
          padding: var(--space-4);
        }

        .qi-main {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }

        .qi-info { flex: 1; }

        .qi-meta {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: var(--space-1);
        }

        .qi-actions {
          display: flex;
          gap: var(--space-1);
          margin-top: var(--space-3);
          padding-top: var(--space-3);
          border-top: 1px solid var(--border-light);
          justify-content: flex-end;
        }

        .missed-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .missed-card {
          padding: var(--space-4);
        }

        .walkin-card {
          padding: var(--space-5);
        }

        @media (max-width: 1024px) {
          .today-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
