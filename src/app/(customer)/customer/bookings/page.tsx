'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Clock, Users, MapPin, Phone, Star, Scissors, Navigation, XCircle
} from 'lucide-react';
import {
  fetchCustomerActiveAndPastBookings,
  cancelBookingRecord,
  subscribeToQueueChanges,
} from '@/lib/data-service';
import { calculateETA, calculateDepartureTime } from '@/lib/eta-engine';
import { formatPrice, cn, getInitials } from '@/lib/utils';
import { Booking, QueueEntry } from '@/types';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export default function CustomerBookingsPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'past'>('active');
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [pastBookings, setPastBookings] = useState<Booking[]>([]);
  const [queuePeers, setQueuePeers] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      const data = await fetchCustomerActiveAndPastBookings();
      setActiveBookings(data.active);
      setPastBookings(data.past);
      setQueuePeers(data.queuePeers);
    } catch (err) {
      console.error('Failed to load bookings', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchCustomerActiveAndPastBookings()
      .then(data => {
        if (!active) return;
        setActiveBookings(data.active);
        setPastBookings(data.past);
        setQueuePeers(data.queuePeers);
      })
      .catch(err => console.error('Failed to load bookings', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeQueueBooking = activeBookings.find(b => b.booking_type !== 'scheduled');
  const activeScheduled = activeBookings.filter(b => b.booking_type === 'scheduled');
  const activeBarberId = activeQueueBooking?.barber_id;

  // Live Realtime updates when Supabase is configured
  useEffect(() => {
    if (!activeBarberId) return;
    return subscribeToQueueChanges({ barberId: activeBarberId }, () => {
      loadBookings();
    });
  }, [activeBarberId, loadBookings]);

  // Compute live ETA using eta-engine.ts
  const myEntry = activeQueueBooking
    ? queuePeers.find(q => q.booking_id === activeQueueBooking.id)
    : queuePeers.find(q => q.booking_id === 'booking-4');

  const computedEta = (() => {
    if (!myEntry) return { wait: 0, ahead: 0, shouldLeave: false, minsUntilLeave: 0 };
    const items = queuePeers.map(q => ({
      booking_id: q.booking_id,
      customer_name: q.booking?.customer_name ?? 'Customer',
      service_duration_minutes: q.booking?.service?.duration_minutes ?? 20,
      position: q.position,
      status: q.status,
      started_at: q.started_at,
    }));
    const servingItem = queuePeers.find(q => q.status === 'in_service');
    const eta = calculateETA(myEntry.position, items, {
      barber_id: myEntry.barber_id,
      current_booking_id: servingItem?.booking_id ?? null,
      status: servingItem ? 'serving' : 'idle',
      current_service_started_at: servingItem?.started_at ?? null,
      break_started_at: null,
      break_duration_minutes: null,
      updated_at: new Date().toISOString(),
    });
    const dep = calculateDepartureTime(eta.estimated_start_time, 10, 5);
    return {
      wait: eta.estimated_wait_minutes,
      ahead: eta.customers_ahead,
      shouldLeave: dep.should_leave_now,
      minsUntilLeave: dep.minutes_until_departure,
    };
  })();

  const handleCancel = async (bookingId: string) => {
    setCancelling(true);
    try {
      await cancelBookingRecord(bookingId);
      await loadBookings();
    } finally {
      setCancelling(false);
    }
  };

  const displayShopName = activeQueueBooking?.shop?.name ?? 'Royal Cuts Salon';
  const displayShopAddress = activeQueueBooking?.shop?.address ?? 'MG Road, Indore';
  const displayShopPhone = activeQueueBooking?.shop?.phone ?? '+91 98765 43210';
  const displayBarberName = activeQueueBooking?.barber?.display_name ?? 'Rajesh Kumar';
  const displayServiceName = activeQueueBooking?.service?.name ?? 'Haircut';
  const displayServicePrice = activeQueueBooking?.service?.price ?? 150;
  const displayServiceDuration = activeQueueBooking?.service?.duration_minutes ?? 20;
  const displayToken = activeQueueBooking?.token_number ?? 104;

  const showMockQueue = !isSupabaseConfigured() && !activeQueueBooking;

  return (
    <div className="bookings-page">
      <div className="bookings-container">
        <h1 className="page-title" style={{ marginBottom: 'var(--space-6)' }}>My Bookings</h1>

        {loading && (
          <div className="text-center" style={{ padding: 'var(--space-10)' }}>
            <div className="spinner spinner-lg" style={{ margin: '0 auto' }}></div>
          </div>
        )}

        {/* Active Queue Card */}
        {!loading && (activeQueueBooking || showMockQueue) && (
          <div className="active-queue-card card card-highlight animate-fadeInUp" style={{ marginBottom: 'var(--space-8)' }}>
            <div className="aq-header">
              <span className="badge badge-live">
                <span className="status-dot status-dot-online status-dot-pulse" style={{ width: 6, height: 6 }}></span>
                Live Queue
              </span>
              <span className="token token-active">#{displayToken}</span>
            </div>

            <div className="aq-eta">
              <div className="aq-eta-main">
                <div className="eta-display text-gradient">
                  ~{computedEta.wait}<span className="eta-unit">min</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Estimated wait time</p>
              </div>
            </div>

            <div className="aq-details">
              <div className="aq-detail-row">
                <div className="aq-detail">
                  <Users size={16} color="var(--text-muted)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{computedEta.ahead} customers ahead</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                      Position #{myEntry?.position ?? 1} in queue
                    </div>
                  </div>
                </div>
                <div className="aq-detail">
                  <Scissors size={16} color="var(--text-muted)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{displayBarberName}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>Barber</div>
                  </div>
                </div>
              </div>
              <div className="aq-detail-row">
                <div className="aq-detail">
                  <MapPin size={16} color="var(--text-muted)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{displayShopName}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>{displayShopAddress}</div>
                  </div>
                </div>
                <div className="aq-detail">
                  <Clock size={16} color="var(--text-muted)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{displayServiceName}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                      {displayServiceDuration} min • {formatPrice(displayServicePrice)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {computedEta.wait <= 25 && (
              <div className="departure-alert animate-fadeIn">
                <Navigation size={18} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    {computedEta.shouldLeave
                      ? "You're almost up! Head to the shop now."
                      : `Leave in ~${computedEta.minsUntilLeave} minutes`}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', opacity: 0.8 }}>
                    ~10 min travel time to shop
                  </div>
                </div>
              </div>
            )}

            {queuePeers.length > 0 && (
              <div className="queue-progress">
                <div className="queue-progress-label">Queue progress</div>
                <div className="progress" style={{ height: 8 }}>
                  <div
                    className="progress-bar"
                    style={{
                      width: `${Math.min(100, Math.max(15, Math.round(100 / Math.max(1, computedEta.ahead + 1))))}%`,
                    }}
                  ></div>
                </div>
                <div className="queue-progress-positions">
                  {queuePeers.slice(0, 6).map((entry, i) => {
                    const isYou = myEntry?.id === entry.id;
                    return (
                      <div
                        key={entry.id}
                        className={cn(
                          'qp-position',
                          entry.status === 'in_service' && 'qp-serving',
                          isYou && 'qp-you'
                        )}
                      >
                        <div className="qp-dot"></div>
                        <span className="qp-name">
                          {isYou ? 'You' : entry.booking?.customer_name?.split(' ')[0] || 'Guest'}
                        </span>
                        <span className="qp-status">
                          {entry.status === 'in_service' ? 'Serving' : `#${i + 1}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="aq-actions">
              <a
                href={`tel:${displayShopPhone.replace(/\s+/g, '')}`}
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
              >
                <Phone size={14} />
                Call Shop
              </a>
              <button
                className="btn btn-danger btn-sm"
                style={{ flex: 1 }}
                disabled={cancelling || !activeQueueBooking}
                onClick={() => activeQueueBooking && handleCancel(activeQueueBooking.id)}
              >
                <XCircle size={14} />
                {cancelling ? 'Cancelling…' : 'Cancel'}
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          {(['active', 'upcoming', 'past'] as const).map(tab => (
            <button
              key={tab}
              className={cn('tab', activeTab === tab && 'active')}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === 'active' && !loading && !activeQueueBooking && !showMockQueue && (
          <div className="empty-state">
            <div className="empty-state-icon"><Clock size={32} /></div>
            <h3 className="empty-state-title">No Active Queue</h3>
            <p className="empty-state-description">Find a nearby shop and join a live queue anytime.</p>
            <Link href="/customer/home" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
              Find a Shop
            </Link>
          </div>
        )}

        {activeTab === 'active' && !loading && (activeQueueBooking || showMockQueue) && (
          <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
            <p style={{ color: 'var(--text-muted)' }}>Your active queue is shown above.</p>
          </div>
        )}

        {activeTab === 'upcoming' && (
          activeScheduled.length > 0 ? (
            <div className="booking-list stagger-children">
              {activeScheduled.map(b => (
                <div key={b.id} className="card" style={{ padding: 'var(--space-4)' }}>
                  <div className="bl-row">
                    <div>
                      <div style={{ fontWeight: 700 }}>{b.service?.name ?? 'Appointment'}</div>
                      <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                        {b.barber?.display_name} • {b.shop?.name}
                      </div>
                    </div>
                    <span className="badge badge-primary">#{b.token_number}</span>
                  </div>
                  <div className="bl-footer">
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {b.scheduled_at ? new Date(b.scheduled_at).toLocaleString('en-IN') : 'Scheduled'}
                    </span>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(b.id)}
                      disabled={cancelling}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon"><Clock size={32} /></div>
              <h3 className="empty-state-title">No Upcoming Bookings</h3>
              <p className="empty-state-description">Schedule an appointment at your favorite barber shop.</p>
              <Link href="/customer/home" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
                Find a Shop
              </Link>
            </div>
          )
        )}

        {activeTab === 'past' && (
          pastBookings.length > 0 ? (
            <div className="booking-list stagger-children">
              {pastBookings.map(b => (
                <div key={b.id} className="card" style={{ padding: 'var(--space-4)' }}>
                  <div className="bl-row">
                    <div className="flex items-center gap-3">
                      <div className="avatar avatar-md">{getInitials(b.barber?.display_name || 'B')}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{b.service?.name ?? 'Haircut'}</div>
                        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                          {b.barber?.display_name} • {b.shop?.name}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 600 }}>{formatPrice(b.service?.price ?? 0)}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                        {b.status.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                  <div className="bl-footer">
                    <div className="flex items-center gap-1">
                      <Star size={14} className="star star-filled" />
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        Token #{b.token_number}
                      </span>
                    </div>
                    <Link
                      href={b.shop?.slug ? `/customer/shop/${b.shop.slug}` : '/customer/home'}
                      className="btn btn-primary btn-sm"
                    >
                      <Scissors size={14} />
                      Book Again
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon"><Scissors size={32} /></div>
              <h3 className="empty-state-title">No Past Bookings</h3>
              <p className="empty-state-description">Your completed haircuts will appear here.</p>
            </div>
          )
        )}
      </div>

      <style jsx>{`
        .bookings-page {
          min-height: calc(100vh - var(--header-height));
        }
        .bookings-container {
          max-width: 720px;
          margin: 0 auto;
          padding: var(--space-6);
        }
        .active-queue-card {
          padding: var(--space-6);
        }
        .aq-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-6);
        }
        .aq-eta {
          text-align: center;
          padding: var(--space-6) 0;
          border-bottom: 1px solid var(--border-light);
          margin-bottom: var(--space-6);
        }
        .aq-details {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }
        .aq-detail-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-4);
        }
        .aq-detail {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
        }
        .departure-alert {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-4);
          background: rgba(253, 203, 110, 0.1);
          border: 1px solid rgba(253, 203, 110, 0.3);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-6);
          color: var(--warning);
        }
        .queue-progress {
          margin-bottom: var(--space-6);
        }
        .queue-progress-label {
          font-size: var(--text-xs);
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          font-weight: 600;
          margin-bottom: var(--space-3);
        }
        .queue-progress-positions {
          display: flex;
          justify-content: space-between;
          margin-top: var(--space-3);
        }
        .qp-position {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }
        .qp-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--border);
        }
        .qp-serving .qp-dot {
          background: var(--secondary);
          box-shadow: 0 0 8px var(--secondary);
        }
        .qp-you .qp-dot {
          background: var(--primary);
          box-shadow: 0 0 8px var(--primary);
        }
        .qp-name {
          font-size: 10px;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .qp-you .qp-name {
          color: var(--primary-light);
        }
        .qp-status {
          font-size: 9px;
          color: var(--text-muted);
        }
        .aq-actions {
          display: flex;
          gap: var(--space-3);
        }
        .bl-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-3);
        }
        .bl-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: var(--space-3);
          border-top: 1px solid var(--border-light);
        }
        .booking-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
      `}</style>
    </div>
  );
}
