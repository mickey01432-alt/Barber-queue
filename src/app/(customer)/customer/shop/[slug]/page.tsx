'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin, Star, Clock, Users, Phone, ArrowLeft, Scissors,
  Calendar, Zap, ChevronRight, Coffee, CheckCircle2, AlertCircle
} from 'lucide-react';
import { mockShops, mockBarbers, mockServices } from '@/lib/mock-data';
import { formatPrice, formatDuration, formatTime, getInitials, cn } from '@/lib/utils';
import { Barber, BarberWithStatus, Service, BookingType } from '@/types';

type Step = 'info' | 'barber' | 'service' | 'mode' | 'confirm';

export default function ShopProfilePage() {
  const params = useParams();
  const router = useRouter();
  const shop = mockShops.find(s => s.slug === params.slug) || mockShops[0];

  const [step, setStep] = useState<Step>('info');
  const [selectedBarber, setSelectedBarber] = useState<BarberWithStatus | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [bookingMode, setBookingMode] = useState<BookingType>('queue');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);

  const barbers = mockBarbers.filter(b => b.shop_id === shop.id);
  const services = mockServices.filter(s => s.shop_id === shop.id);

  const handleConfirmBooking = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setBookingConfirmed(true);
    }, 1500);
  };

  const getBarberStatusLabel = (barber: BarberWithStatus) => {
    if (barber.is_on_leave) return { label: 'On Leave', cls: 'badge-danger' };
    if (barber.is_on_break) return { label: 'On Break', cls: 'badge-warning' };
    if (barber.barber_status?.status === 'serving') return { label: 'Serving', cls: 'badge-info' };
    if (barber.barber_status?.status === 'idle') return { label: 'Available', cls: 'badge-success' };
    return { label: 'Offline', cls: 'badge-danger' };
  };

  // Confirmation Screen
  if (bookingConfirmed) {
    return (
      <div className="confirm-screen">
        <div className="confirm-card card animate-scaleIn">
          <div className="confirm-icon">
            <CheckCircle2 size={56} color="var(--success)" />
          </div>
          <h2 style={{ marginBottom: 'var(--space-2)' }}>Booking Confirmed! 🎉</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)' }}>
            Your {bookingMode === 'queue' ? 'queue token' : 'appointment'} has been created.
          </p>

          <div className="confirm-details card card-solid">
            <div className="confirm-row">
              <span className="confirm-label">Token Number</span>
              <span className="token token-active" style={{ fontSize: 'var(--text-2xl)' }}>#104</span>
            </div>
            <hr className="divider" />
            <div className="confirm-row">
              <span className="confirm-label">Shop</span>
              <span style={{ fontWeight: 600 }}>{shop.name}</span>
            </div>
            <div className="confirm-row">
              <span className="confirm-label">Barber</span>
              <span style={{ fontWeight: 600 }}>{selectedBarber?.display_name}</span>
            </div>
            <div className="confirm-row">
              <span className="confirm-label">Service</span>
              <span style={{ fontWeight: 600 }}>{selectedService?.name}</span>
            </div>
            <div className="confirm-row">
              <span className="confirm-label">Type</span>
              <span className="badge badge-primary">
                {bookingMode === 'queue' ? 'Live Queue' : 'Scheduled'}
              </span>
            </div>
            {bookingMode === 'queue' && (
              <>
                <hr className="divider" />
                <div className="confirm-row">
                  <span className="confirm-label">Estimated Wait</span>
                  <span className="eta-display text-gradient" style={{ fontSize: 'var(--text-2xl)' }}>
                    ~{selectedBarber?.estimated_wait}<span className="eta-unit" style={{ fontSize: 'var(--text-sm)' }}>min</span>
                  </span>
                </div>
                <div className="confirm-row">
                  <span className="confirm-label">Customers Ahead</span>
                  <span style={{ fontWeight: 600 }}>{selectedBarber?.queue_length}</span>
                </div>
              </>
            )}
            <div className="confirm-row">
              <span className="confirm-label">Price</span>
              <span style={{ fontWeight: 700, color: 'var(--primary-light)' }}>
                {formatPrice(selectedService?.price || 0)}
              </span>
            </div>
          </div>

          <div className="flex gap-3" style={{ width: '100%', marginTop: 'var(--space-6)' }}>
            <Link href="/customer/bookings" className="btn btn-primary btn-lg" style={{ flex: 1 }}>
              Track Queue
            </Link>
            <Link href="/customer/home" className="btn btn-outline btn-lg" style={{ flex: 1 }}>
              Go Home
            </Link>
          </div>
        </div>

        <style jsx>{`
          .confirm-screen {
            min-height: calc(100vh - var(--header-height));
            display: flex;
            align-items: center;
            justify-content: center;
            padding: var(--space-6);
          }
          .confirm-card {
            max-width: 480px;
            width: 100%;
            text-align: center;
            padding: var(--space-10);
          }
          .confirm-icon {
            margin-bottom: var(--space-6);
          }
          .confirm-details {
            text-align: left;
            padding: var(--space-5);
          }
          .confirm-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: var(--space-2) 0;
          }
          .confirm-label {
            font-size: var(--text-sm);
            color: var(--text-muted);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="shop-profile">
      {/* Back Navigation */}
      <div className="shop-nav">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            if (step === 'info') router.back();
            else if (step === 'barber') setStep('info');
            else if (step === 'service') setStep('barber');
            else if (step === 'mode') setStep('service');
            else if (step === 'confirm') setStep('mode');
          }}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* Step Indicator */}
        <div className="step-indicator">
          {(['info', 'barber', 'service', 'mode', 'confirm'] as Step[]).map((s, i) => (
            <div
              key={s}
              className={cn(
                'step-dot',
                step === s && 'step-dot-active',
                (['info', 'barber', 'service', 'mode', 'confirm'] as Step[]).indexOf(step) > i && 'step-dot-done'
              )}
            />
          ))}
        </div>
      </div>

      <div className="shop-content">
        {/* Step: Shop Info */}
        {step === 'info' && (
          <div className="animate-fadeInUp">
            <div className="shop-hero">
              <div className="shop-hero-image">
                <Scissors size={48} />
              </div>
              <div className="shop-hero-info">
                <h1 style={{ fontSize: 'var(--text-3xl)' }}>{shop.name}</h1>
                <p className="shop-address">
                  <MapPin size={16} />
                  {shop.address}
                </p>
                <div className="shop-hero-meta">
                  <div className="shop-meta-item">
                    <Star size={16} className="star star-filled" />
                    <strong>{shop.rating}</strong>
                    <span>({shop.total_ratings} ratings)</span>
                  </div>
                  <span className="badge badge-live">Open Now</span>
                </div>
              </div>
            </div>

            <p style={{ margin: 'var(--space-6) 0', color: 'var(--text-secondary)' }}>
              {shop.description}
            </p>

            {/* Live Stats */}
            <div className="shop-live-stats">
              <div className="card card-solid stat-card">
                <div className="stat-value" style={{ color: 'var(--warning)', fontSize: 'var(--text-2xl)' }}>
                  ~{shop.current_wait_minutes}min
                </div>
                <div className="stat-label">Current Wait</div>
              </div>
              <div className="card card-solid stat-card">
                <div className="stat-value" style={{ color: 'var(--secondary)', fontSize: 'var(--text-2xl)' }}>
                  {shop.queue_length}
                </div>
                <div className="stat-label">In Queue</div>
              </div>
              <div className="card card-solid stat-card">
                <div className="stat-value" style={{ color: 'var(--success)', fontSize: 'var(--text-2xl)' }}>
                  {shop.active_barbers}
                </div>
                <div className="stat-label">Active Barbers</div>
              </div>
            </div>

            <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 'var(--space-6)' }} onClick={() => setStep('barber')}>
              Choose a Barber
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* Step: Barber Selection */}
        {step === 'barber' && (
          <div className="animate-fadeInUp">
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>Choose Your Barber</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)', fontSize: 'var(--text-sm)' }}>
              Select a barber at {shop.name}
            </p>

            <div className="barber-list">
              {barbers.map(barber => {
                const status = getBarberStatusLabel(barber);
                return (
                  <div
                    key={barber.id}
                    className={cn('barber-select-card card card-interactive', selectedBarber?.id === barber.id && 'card-highlight')}
                    onClick={() => {
                      if (!barber.is_on_leave) {
                        setSelectedBarber(barber);
                        setStep('service');
                      }
                    }}
                    style={{ opacity: barber.is_on_leave ? 0.5 : 1, cursor: barber.is_on_leave ? 'not-allowed' : 'pointer' }}
                  >
                    <div className="barber-select-header">
                      <div className="avatar avatar-lg" style={{ fontSize: 'var(--text-lg)' }}>
                        {getInitials(barber.display_name)}
                      </div>
                      <div className="barber-select-info">
                        <h4 style={{ fontSize: 'var(--text-base)' }}>{barber.display_name}</h4>
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{barber.bio}</p>
                        <div className="barber-select-tags">
                          {barber.specialties.map(s => (
                            <span key={s} className="badge badge-primary" style={{ fontSize: '10px', padding: '2px 8px' }}>{s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="barber-select-footer">
                      <div className="shop-meta-item">
                        <Star size={14} className="star star-filled" />
                        <strong>{barber.rating}</strong>
                      </div>
                      <div className="shop-meta-item">
                        <Users size={14} />
                        <span>{barber.queue_length} in queue</span>
                      </div>
                      <div className="shop-meta-item">
                        <Clock size={14} />
                        <span>~{barber.estimated_wait} min</span>
                      </div>
                      <span className={`badge ${status.cls}`}>{status.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step: Service Selection */}
        {step === 'service' && (
          <div className="animate-fadeInUp">
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>Select Service</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)', fontSize: 'var(--text-sm)' }}>
              With {selectedBarber?.display_name}
            </p>

            <div className="service-list">
              {services.map(service => (
                <div
                  key={service.id}
                  className={cn('service-option', selectedService?.id === service.id && 'selected')}
                  onClick={() => {
                    setSelectedService(service);
                    setStep('mode');
                  }}
                >
                  <div className="service-option-info">
                    <div className="service-option-name">
                      <span style={{ marginRight: 'var(--space-2)' }}>{service.icon}</span>
                      {service.name}
                    </div>
                    <div className="service-option-duration">
                      <Clock size={12} style={{ marginRight: 4 }} />
                      {formatDuration(service.duration_minutes)}
                    </div>
                  </div>
                  <div className="service-option-price">{formatPrice(service.price)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step: Booking Mode */}
        {step === 'mode' && (
          <div className="animate-fadeInUp">
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>How Do You Want to Book?</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)', fontSize: 'var(--text-sm)' }}>
              {selectedService?.name} with {selectedBarber?.display_name}
            </p>

            <div className="mode-options">
              <div
                className={cn('mode-card card card-interactive', bookingMode === 'queue' && 'card-highlight')}
                onClick={() => setBookingMode('queue')}
              >
                <div className="mode-icon" style={{ background: 'rgba(0, 206, 201, 0.15)' }}>
                  <Zap size={28} color="var(--secondary)" />
                </div>
                <h3 style={{ marginBottom: 'var(--space-2)' }}>Join Live Queue</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
                  Join now and track your position in real-time. We&apos;ll tell you when to arrive.
                </p>
                <div className="mode-meta">
                  <span className="badge badge-live">
                    <Clock size={12} />
                    ~{selectedBarber?.estimated_wait} min wait
                  </span>
                  <span className="badge badge-info">
                    <Users size={12} />
                    {selectedBarber?.queue_length} ahead
                  </span>
                </div>
              </div>

              <div
                className={cn('mode-card card card-interactive', bookingMode === 'scheduled' && 'card-highlight')}
                onClick={() => setBookingMode('scheduled')}
              >
                <div className="mode-icon" style={{ background: 'rgba(108, 92, 231, 0.15)' }}>
                  <Calendar size={28} color="var(--primary-light)" />
                </div>
                <h3 style={{ marginBottom: 'var(--space-2)' }}>Schedule Appointment</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
                  Reserve a specific time slot with your selected barber.
                </p>

                {bookingMode === 'scheduled' && (
                  <div className="schedule-inputs animate-fadeIn">
                    <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
                      <label className="input-label">Date</label>
                      <input
                        type="date"
                        className="input"
                        value={selectedDate}
                        onChange={e => setSelectedDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Time</label>
                      <select className="input" value={selectedTime} onChange={e => setSelectedTime(e.target.value)}>
                        <option value="">Select time</option>
                        {['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM',
                          '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM',
                          '4:30 PM', '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM',
                          '7:00 PM', '7:30 PM', '8:00 PM'].map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 'var(--space-6)' }}
              onClick={() => setStep('confirm')}
              disabled={bookingMode === 'scheduled' && (!selectedDate || !selectedTime)}
            >
              Review Booking
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* Step: Confirm */}
        {step === 'confirm' && (
          <div className="animate-fadeInUp">
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-6)' }}>Confirm Booking</h2>

            <div className="card card-solid" style={{ marginBottom: 'var(--space-6)' }}>
              <div className="confirm-summary">
                <div className="confirm-row">
                  <span>Shop</span>
                  <strong>{shop.name}</strong>
                </div>
                <div className="confirm-row">
                  <span>Barber</span>
                  <strong>{selectedBarber?.display_name}</strong>
                </div>
                <div className="confirm-row">
                  <span>Service</span>
                  <strong>{selectedService?.icon} {selectedService?.name}</strong>
                </div>
                <div className="confirm-row">
                  <span>Duration</span>
                  <strong>{formatDuration(selectedService?.duration_minutes || 0)}</strong>
                </div>
                <div className="confirm-row">
                  <span>Mode</span>
                  <span className="badge badge-primary">
                    {bookingMode === 'queue' ? 'Live Queue' : 'Scheduled'}
                  </span>
                </div>
                {bookingMode === 'scheduled' && (
                  <div className="confirm-row">
                    <span>Date & Time</span>
                    <strong>{selectedDate} at {selectedTime}</strong>
                  </div>
                )}
                <hr className="divider" />
                <div className="confirm-row">
                  <span style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>Total</span>
                  <span style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--primary-light)' }}>
                    {formatPrice(selectedService?.price || 0)}
                  </span>
                </div>
              </div>
            </div>

            <button
              className="btn btn-primary btn-xl"
              style={{ width: '100%' }}
              onClick={handleConfirmBooking}
              disabled={loading}
            >
              {loading ? (
                <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></span>
              ) : (
                <>
                  {bookingMode === 'queue' ? 'Join Queue' : 'Confirm Appointment'}
                  <CheckCircle2 size={20} />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        .shop-profile {
          max-width: 720px;
          margin: 0 auto;
          padding: var(--space-6);
        }

        .shop-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-6);
        }

        .step-indicator {
          display: flex;
          gap: var(--space-2);
        }

        .step-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--border);
          transition: all var(--transition-fast);
        }

        .step-dot-active {
          width: 24px;
          border-radius: var(--radius-full);
          background: var(--primary);
        }

        .step-dot-done {
          background: var(--success);
        }

        .shop-content {
          min-height: 60vh;
        }

        .shop-hero {
          display: flex;
          gap: var(--space-6);
          align-items: flex-start;
        }

        .shop-hero-image {
          width: 100px;
          height: 100px;
          border-radius: var(--radius-xl);
          background: linear-gradient(135deg, var(--bg-elevated), var(--bg-surface));
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .shop-hero-info {
          flex: 1;
        }

        .shop-address {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          color: var(--text-muted);
          font-size: var(--text-sm);
          margin-top: var(--space-2);
        }

        .shop-hero-meta {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          margin-top: var(--space-3);
        }

        .shop-meta-item {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .shop-live-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-4);
        }

        /* Barber list */
        .barber-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .barber-select-card {
          padding: var(--space-5);
        }

        .barber-select-header {
          display: flex;
          gap: var(--space-4);
          margin-bottom: var(--space-4);
        }

        .barber-select-info {
          flex: 1;
        }

        .barber-select-tags {
          display: flex;
          gap: var(--space-1);
          margin-top: var(--space-2);
          flex-wrap: wrap;
        }

        .barber-select-footer {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding-top: var(--space-3);
          border-top: 1px solid var(--border-light);
          flex-wrap: wrap;
        }

        /* Service list */
        .service-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        /* Mode options */
        .mode-options {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .mode-card {
          padding: var(--space-6);
        }

        .mode-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: var(--space-4);
        }

        .mode-meta {
          display: flex;
          gap: var(--space-2);
        }

        .schedule-inputs {
          margin-top: var(--space-4);
          padding-top: var(--space-4);
          border-top: 1px solid var(--border-light);
        }

        /* Confirm summary */
        .confirm-summary {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .confirm-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-2) 0;
          font-size: var(--text-sm);
          color: var(--text-muted);
        }

        @media (max-width: 768px) {
          .shop-hero { flex-direction: column; }
          .shop-hero-image { width: 80px; height: 80px; }
          .shop-live-stats { grid-template-columns: repeat(3, 1fr); gap: var(--space-2); }
        }
      `}</style>
    </div>
  );
}
