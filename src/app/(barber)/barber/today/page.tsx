'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Users, Clock, CheckCircle2, XCircle, AlertTriangle, Play,
  Coffee, Scissors, DollarSign, Zap, Phone, SkipForward, UserPlus
} from 'lucide-react';
import { mockQueueEntries, mockServices, mockMissedTokens } from '@/lib/mock-data';
import {
  fetchQueueEntriesForBarber,
  fetchShopServices,
  createBookingViaRPC,
  startServingEntry,
  completeServingEntry,
  skipQueueEntry,
  toggleBarberBreakRecord,
  subscribeToQueueChanges,
} from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatTime, formatPrice, cn } from '@/lib/utils';
import type { QueueEntry, Service } from '@/types';

export default function BarberTodayPage() {
  const currentUser = useCurrentUser();
  const barberId = currentUser.barber?.id ?? (isSupabaseConfigured() ? '' : 'barber-1');
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');

  const [currentlyServing, setCurrentlyServing] = useState<QueueEntry | null>(
    isSupabaseConfigured() ? null : mockQueueEntries[0]
  );
  const [queue, setQueue] = useState<QueueEntry[]>(
    isSupabaseConfigured() ? [] : mockQueueEntries.filter(q => q.status === 'waiting')
  );
  const [services, setServices] = useState<Service[]>(isSupabaseConfigured() ? [] : mockServices);
  const [completedCount, setCompletedCount] = useState(isSupabaseConfigured() ? 0 : 12);
  const [breakOverride, setBreakOverride] = useState<boolean | null>(null);
  const isOnBreak = breakOverride ?? Boolean(currentUser.barber?.is_on_break);

  // Walk-in form state
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInService, setWalkInService] = useState('');
  const [walkInSuccess, setWalkInSuccess] = useState<string | null>(null);
  const [walkInError, setWalkInError] = useState<string | null>(null);

  const refreshQueue = useCallback(async () => {
    if (!barberId) return;
    try {
      const entries = await fetchQueueEntriesForBarber(barberId);
      setCurrentlyServing(entries.find(e => e.status === 'in_service') ?? null);
      setQueue(entries.filter(e => e.status === 'waiting'));
    } catch (err) {
      console.error('Failed to refresh queue', err);
    }
  }, [barberId]);

  useEffect(() => {
    if (!barberId || !shopId || !isSupabaseConfigured()) return;
    let active = true;
    fetchQueueEntriesForBarber(barberId)
      .then(entries => {
        if (!active) return;
        setCurrentlyServing(entries.find(e => e.status === 'in_service') ?? null);
        setQueue(entries.filter(e => e.status === 'waiting'));
      })
      .catch(console.error);
    fetchShopServices(shopId)
      .then(data => {
        if (active) setServices(data);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [barberId, shopId]);

  useEffect(() => {
    if (!barberId || !isSupabaseConfigured()) return;
    return subscribeToQueueChanges({ barberId }, refreshQueue);
  }, [barberId, refreshQueue]);

  const handleCompleteService = async () => {
    if (!currentlyServing) return;
    const finished = currentlyServing;
    const next = queue[0] ?? null;

    setCompletedCount(prev => prev + 1);
    setCurrentlyServing(next ? { ...next, status: 'in_service', started_at: new Date().toISOString() } : null);
    setQueue(prev => prev.slice(1));

    try {
      await completeServingEntry(finished);
      if (next) await startServingEntry(next);
    } catch (err) {
      console.error('Failed to complete service', err);
      refreshQueue();
    }
  };

  const handleMissToken = async () => {
    if (!currentlyServing) return;
    const skipped = currentlyServing;
    const next = queue[0] ?? null;

    setCurrentlyServing(next ? { ...next, status: 'in_service', started_at: new Date().toISOString() } : null);
    setQueue(prev => prev.slice(1));

    try {
      await skipQueueEntry(skipped);
      if (next) await startServingEntry(next);
    } catch (err) {
      console.error('Failed to skip token', err);
      refreshQueue();
    }
  };

  const handleStartNext = async () => {
    if (queue.length === 0) return;
    const next = queue[0];
    setCurrentlyServing({ ...next, status: 'in_service', started_at: new Date().toISOString() });
    setQueue(prev => prev.slice(1));
    try {
      await startServingEntry(next);
    } catch (err) {
      console.error('Failed to start next customer', err);
      refreshQueue();
    }
  };

  const handleToggleBreak = async () => {
    const nextBreak = !isOnBreak;
    setBreakOverride(nextBreak);
    if (barberId) {
      try {
        await toggleBarberBreakRecord(barberId, nextBreak, 15);
      } catch (err) {
        console.error('Failed to toggle break', err);
      }
    }
  };

  const handleAddWalkIn = async () => {
    setWalkInError(null);
    if (!walkInName.trim()) { setWalkInError('Customer name is required.'); return; }
    if (!walkInPhone.trim()) { setWalkInError('Phone number is required.'); return; }
    if (!walkInService) { setWalkInError('Please select a service.'); return; }

    try {
      const result = await createBookingViaRPC({
        shopId: shopId || 'shop-1',
        barberId: barberId || 'barber-1',
        serviceId: walkInService,
        customerName: walkInName.trim(),
        customerPhone: walkInPhone.trim(),
        bookingType: 'walkin',
        source: 'walkin',
      });

      const service = services.find(s => s.id === walkInService);
      if (result.queue_entry && !isSupabaseConfigured()) {
        setQueue(prev => [
          ...prev,
          {
            ...result.queue_entry!,
            position: prev.length + 2,
            booking: result.queue_entry!.booking
              ? { ...result.queue_entry!.booking, service }
              : undefined,
          },
        ]);
      } else {
        await refreshQueue();
      }

      setWalkInSuccess(`Token #${result.token_number} issued for ${walkInName.trim()}!`);
      setWalkInName('');
      setWalkInPhone('');
      setWalkInService('');
      setTimeout(() => setWalkInSuccess(null), 4000);
    } catch (err) {
      setWalkInError(err instanceof Error ? err.message : 'Failed to add walk-in.');
    }
  };

  const missedTokens = isSupabaseConfigured() ? [] : mockMissedTokens;

  return (
    <div className="barber-today">
      <div className="page-header">
        <div>
          <h1 className="page-title">Today&apos;s Overview</h1>
          <p className="page-subtitle" suppressHydrationWarning>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            className={cn('btn', isOnBreak ? 'btn-success' : 'btn-outline')}
            onClick={handleToggleBreak}
          >
            <Coffee size={16} />
            {isOnBreak ? 'End Break' : 'Take Break'}
          </button>
        </div>
      </div>

      {isOnBreak && (
        <div className="break-banner animate-fadeIn">
          <Coffee size={20} />
          <div>
            <strong>You&apos;re on break</strong>
            <span style={{ opacity: 0.8 }}> — Queue is paused. Customers are notified.</span>
          </div>
          <button
            className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: 'none', marginLeft: 'auto' }}
            onClick={handleToggleBreak}
          >
            End Break
          </button>
        </div>
      )}

      <div className="grid grid-4 stagger-children" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="card stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(117, 125, 111, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20} color="var(--secondary-light)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--secondary-light)' }}>{queue.length}</div>
          <div className="stat-label">In Queue</div>
        </div>

        <div className="card stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(93, 140, 102, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={20} color="var(--success)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{completedCount}</div>
          <div className="stat-label">Completed</div>
        </div>

        <div className="card stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(212, 163, 89, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={20} color="var(--warning)" />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{currentlyServing ? 1 : 0}</div>
          <div className="stat-label">Serving Now</div>
        </div>

        <div className="card stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'rgba(109, 8, 8, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={20} color="var(--primary-light)" />
            </div>
          </div>
          <div className="stat-value text-gradient">{isSupabaseConfigured() ? 'Live' : '₹2,480'}</div>
          <div className="stat-label">{isSupabaseConfigured() ? 'Queue Sync' : "Today's Earnings"}</div>
        </div>
      </div>

      <div className="today-grid">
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
                  <span>
                    {currentlyServing.booking?.service?.name ||
                      services.find(s => s.id === currentlyServing.booking?.service_id)?.name ||
                      'Haircut'}
                  </span>
                </div>
                <div className="serving-detail">
                  <Clock size={14} />
                  <span suppressHydrationWarning>
                    {currentlyServing.started_at ? `Started ${formatTime(currentlyServing.started_at)}` : 'Ready to start'}
                  </span>
                </div>
                <div className="serving-detail">
                  <Phone size={14} />
                  <span>{currentlyServing.booking?.customer_phone}</span>
                </div>
                <div className="serving-detail">
                  <span className="badge badge-info" style={{ fontSize: '10px' }}>{currentlyServing.booking?.source?.toUpperCase()}</span>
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
              <Scissors size={40} style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-4)', marginInline: 'auto' }} />
              <h4 style={{ marginBottom: 'var(--space-2)' }}>No One Being Served</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                Start serving the next customer in queue.
              </p>
              {queue.length > 0 && (
                <button className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }} onClick={handleStartNext}>
                  <Play size={16} />
                  Start Next ({queue[0].booking?.customer_name})
                </button>
              )}
            </div>
          )}

          <h3 style={{ marginTop: 'var(--space-8)', marginBottom: 'var(--space-4)' }}>
            Waiting Queue ({queue.length})
          </h3>

          <div className="queue-list">
            {queue.map(entry => (
              <div key={entry.id} className="card queue-item">
                <div className="qi-main">
                  <div className="queue-position queue-position-waiting">
                    {String(entry.position).padStart(2, '0')}
                  </div>
                  <div className="qi-info">
                    <div style={{ fontWeight: 600 }}>{entry.booking?.customer_name}</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                      {entry.booking?.service?.name ||
                        services.find(s => s.id === entry.booking?.service_id)?.name} • Token #{entry.booking?.token_number}
                    </div>
                  </div>
                  <div className="qi-meta">
                    <span className="badge badge-warning">~{entry.estimated_wait_minutes} min</span>
                    <span
                      className="badge"
                      style={{
                        background: entry.booking?.source === 'walkin' ? 'rgba(212, 163, 89, 0.2)' : 'rgba(109, 8, 8, 0.25)',
                        color: entry.booking?.source === 'walkin' ? 'var(--warning)' : 'var(--accent-beige)',
                        border: 'none',
                        fontSize: '10px',
                      }}
                    >
                      {entry.booking?.source?.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="qi-actions">
                  {entry.booking?.customer_phone && (
                    <a
                      href={`tel:${entry.booking.customer_phone.replace(/\s+/g, '')}`}
                      className="btn btn-ghost btn-sm"
                      aria-label="Call customer"
                    >
                      <Phone size={14} />
                    </a>
                  )}
                </div>
              </div>
            ))}

            {queue.length === 0 && (
              <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                <div className="empty-state-icon"><Users size={32} /></div>
                <h4 className="empty-state-title">Queue Empty</h4>
                <p className="empty-state-description">No customers waiting right now.</p>
              </div>
            )}
          </div>
        </div>

        <div className="today-sidebar">
          {missedTokens.length > 0 && (
            <>
              <h3 style={{ marginBottom: 'var(--space-4)' }}>
                <AlertTriangle size={16} style={{ color: 'var(--danger)', marginRight: 'var(--space-2)' }} />
                Missed Tokens ({missedTokens.length})
              </h3>
              <div className="missed-list" style={{ marginBottom: 'var(--space-8)' }}>
                {missedTokens.map(mt => (
                  <div key={mt.id} className="card missed-card">
                    <div className="flex items-center gap-3">
                      <div className="queue-position" style={{ width: 40, height: 40, fontSize: 'var(--text-sm)', background: 'var(--danger-bg)', color: 'var(--danger)' }}>
                        #{mt.booking?.token_number}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{mt.booking?.customer_name}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }} suppressHydrationWarning>
                          Missed {formatTime(mt.missed_at)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <h3 style={{ marginBottom: 'var(--space-4)' }}>
            <Zap size={16} style={{ color: 'var(--warning)', marginRight: 'var(--space-2)' }} />
            Add Walk-in
          </h3>
          <div className="card walkin-card">
            {walkInSuccess && (
              <div style={{
                background: 'rgba(93, 140, 102, 0.15)',
                border: '1px solid var(--success)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3)',
                marginBottom: 'var(--space-3)',
                fontSize: 'var(--text-sm)',
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
              }}>
                <CheckCircle2 size={14} />
                {walkInSuccess}
              </div>
            )}
            {walkInError && (
              <div style={{
                background: 'rgba(109, 8, 8, 0.15)',
                border: '1px solid var(--danger)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3)',
                marginBottom: 'var(--space-3)',
                fontSize: 'var(--text-sm)',
                color: 'var(--danger)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
              }}>
                <XCircle size={14} />
                {walkInError}
              </div>
            )}
            <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
              <input
                className="input"
                placeholder="Customer name"
                value={walkInName}
                onChange={e => { setWalkInError(null); setWalkInName(e.target.value); }}
              />
            </div>
            <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
              <input
                className="input"
                placeholder="Phone number"
                type="tel"
                value={walkInPhone}
                onChange={e => { setWalkInError(null); setWalkInPhone(e.target.value); }}
              />
            </div>
            <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
              <select
                className="input"
                value={walkInService}
                onChange={e => { setWalkInError(null); setWalkInService(e.target.value); }}
              >
                <option value="">Select service</option>
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.icon} {s.name} — {formatPrice(s.price)}</option>
                ))}
              </select>
            </div>
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleAddWalkIn}
            >
              <UserPlus size={16} />
              Add to Queue
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .barber-today { animation: fadeIn var(--transition-base) ease-out; }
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
        .serving-card { padding: var(--space-6); }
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
        .serving-actions { display: flex; gap: var(--space-3); }
        .queue-list { display: flex; flex-direction: column; gap: var(--space-3); }
        .queue-item { padding: var(--space-4); }
        .qi-main { display: flex; align-items: center; gap: var(--space-4); }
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
        .missed-list { display: flex; flex-direction: column; gap: var(--space-3); }
        .missed-card { padding: var(--space-4); }
        .walkin-card { padding: var(--space-5); }
        @media (max-width: 1024px) {
          .today-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
