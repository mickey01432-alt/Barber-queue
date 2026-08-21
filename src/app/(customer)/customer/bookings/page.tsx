'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Clock, Users, MapPin, Phone, Star, Scissors, Zap, Navigation,
  ChevronDown, ChevronUp, CheckCircle2, XCircle, AlertTriangle
} from 'lucide-react';
import { mockQueueEntries, mockBarbers, mockServices } from '@/lib/mock-data';
import { formatTime, formatDuration, formatPrice, cn } from '@/lib/utils';

export default function CustomerBookingsPage() {
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'past'>('active');
  const [etaMinutes, setEtaMinutes] = useState(32);
  const [expandedBooking, setExpandedBooking] = useState<string | null>('booking-4');

  // Simulate live ETA countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setEtaMinutes(prev => Math.max(0, prev - 1));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const myBooking = mockQueueEntries.find(q => q.booking_id === 'booking-4');
  const barber = mockBarbers[0];
  const service = mockServices[0];

  return (
    <div className="bookings-page">
      <div className="bookings-container">
        <h1 className="page-title" style={{ marginBottom: 'var(--space-6)' }}>My Bookings</h1>

        {/* Active Queue Card */}
        <div className="active-queue-card card card-highlight animate-fadeInUp" style={{ marginBottom: 'var(--space-8)' }}>
          <div className="aq-header">
            <span className="badge badge-live">
              <span className="status-dot status-dot-online status-dot-pulse" style={{ width: 6, height: 6 }}></span>
              Live Queue
            </span>
            <span className="token token-active">#104</span>
          </div>

          <div className="aq-eta">
            <div className="aq-eta-main">
              <div className="eta-display text-gradient">
                ~{etaMinutes}<span className="eta-unit">min</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Estimated wait time</p>
            </div>
          </div>

          <div className="aq-details">
            <div className="aq-detail-row">
              <div className="aq-detail">
                <Users size={16} color="var(--text-muted)" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>3 customers ahead</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>Position #4 in queue</div>
                </div>
              </div>
              <div className="aq-detail">
                <Scissors size={16} color="var(--text-muted)" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Rajesh Kumar</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>Barber</div>
                </div>
              </div>
            </div>
            <div className="aq-detail-row">
              <div className="aq-detail">
                <MapPin size={16} color="var(--text-muted)" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Royal Cuts Salon</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>MG Road, Indore</div>
                </div>
              </div>
              <div className="aq-detail">
                <Clock size={16} color="var(--text-muted)" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>Haircut</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>20 min • ₹150</div>
                </div>
              </div>
            </div>
          </div>

          {/* Departure Alert */}
          {etaMinutes <= 25 && (
            <div className="departure-alert animate-fadeIn">
              <Navigation size={18} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                  {etaMinutes <= 10 ? "You're almost up! Head to the shop now." : `Leave in ~${etaMinutes - 10} minutes`}
                </div>
                <div style={{ fontSize: 'var(--text-xs)', opacity: 0.8 }}>
                  ~10 min travel time to shop
                </div>
              </div>
            </div>
          )}

          {/* Queue Progress */}
          <div className="queue-progress">
            <div className="queue-progress-label">Queue progress</div>
            <div className="progress" style={{ height: 8 }}>
              <div className="progress-bar" style={{ width: '25%' }}></div>
            </div>
            <div className="queue-progress-positions">
              {mockQueueEntries.map((entry, i) => (
                <div
                  key={entry.id}
                  className={cn(
                    'qp-position',
                    entry.status === 'in_service' && 'qp-serving',
                    entry.booking_id === 'booking-4' && 'qp-you'
                  )}
                >
                  <div className="qp-dot"></div>
                  <span className="qp-name">
                    {entry.booking_id === 'booking-4' ? 'You' : entry.booking?.customer_name?.split(' ')[0]}
                  </span>
                  <span className="qp-status">
                    {entry.status === 'in_service' ? 'Serving' : `#${i + 1}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="aq-actions">
            <button className="btn btn-outline btn-sm" style={{ flex: 1 }}>
              <Phone size={14} />
              Call Shop
            </button>
            <button className="btn btn-danger btn-sm" style={{ flex: 1 }}>
              <XCircle size={14} />
              Cancel
            </button>
          </div>
        </div>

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

        {/* Booking List */}
        {activeTab === 'past' && (
          <div className="booking-list stagger-children">
            <div className="card" style={{ padding: 'var(--space-4)' }}>
              <div className="bl-row">
                <div className="flex items-center gap-3">
                  <div className="avatar avatar-md">RK</div>
                  <div>
                    <div style={{ fontWeight: 600 }}>Haircut + Beard</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                      Rajesh Kumar • Royal Cuts
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600 }}>₹200</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>14 days ago</div>
                </div>
              </div>
              <div className="bl-footer">
                <div className="flex items-center gap-1">
                  <Star size={14} className="star star-filled" />
                  <Star size={14} className="star star-filled" />
                  <Star size={14} className="star star-filled" />
                  <Star size={14} className="star star-filled" />
                  <Star size={14} className="star star-filled" />
                </div>
                <button className="btn btn-primary btn-sm">
                  <Scissors size={14} />
                  Book Again
                </button>
              </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-4)' }}>
              <div className="bl-row">
                <div className="flex items-center gap-3">
                  <div className="avatar avatar-md">AS</div>
                  <div>
                    <div style={{ fontWeight: 600 }}>Haircut</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                      Amit Sharma • Royal Cuts
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600 }}>₹150</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>30 days ago</div>
                </div>
              </div>
              <div className="bl-footer">
                <div className="flex items-center gap-1">
                  <Star size={14} className="star star-filled" />
                  <Star size={14} className="star star-filled" />
                  <Star size={14} className="star star-filled" />
                  <Star size={14} className="star star-filled" />
                  <Star size={14} className="star" />
                </div>
                <button className="btn btn-primary btn-sm">
                  <Scissors size={14} />
                  Book Again
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'active' && (
          <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
            <p style={{ color: 'var(--text-muted)' }}>Your active queue is shown above ☝️</p>
          </div>
        )}

        {activeTab === 'upcoming' && (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Clock size={32} />
            </div>
            <h3 className="empty-state-title">No Upcoming Bookings</h3>
            <p className="empty-state-description">
              Schedule an appointment at your favorite barber shop.
            </p>
            <Link href="/customer/home" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
              Find a Shop
            </Link>
          </div>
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
