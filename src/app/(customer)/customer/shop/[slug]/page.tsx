'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin, Star, Clock, Users, ArrowLeft, Scissors,
  Calendar, Zap, ChevronRight, CheckCircle2, AlertCircle
} from 'lucide-react';
import {
  fetchShopBySlug,
  fetchBarbersWithStatus,
  fetchShopServices,
  createBookingViaRPC,
} from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { formatPrice, formatDuration, getInitials, cn } from '@/lib/utils';
import { ShopWithDistance, BarberWithStatus, Service, BookingType } from '@/types';

type Step = 'info' | 'barber' | 'service' | 'mode' | 'confirm';

export default function ShopProfilePage() {
  const params = useParams();
  const router = useRouter();
  const currentUser = useCurrentUser();
  const shopSlug = (params.slug as string) || 'royal-cuts-salon';

  const [shop, setShop] = useState<ShopWithDistance | null>(null);
  const [barbers, setBarbers] = useState<BarberWithStatus[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [pageLoading, setPageLoading] = useState(true);

  const [step, setStep] = useState<Step>('info');
  const [selectedBarber, setSelectedBarber] = useState<BarberWithStatus | null>(null);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [bookingMode, setBookingMode] = useState<BookingType>('queue');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [confirmedToken, setConfirmedToken] = useState<number>(104);
  const [confirmedWait, setConfirmedWait] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const shopData = await fetchShopBySlug(shopSlug);
        if (!active || !shopData) {
          if (active) setPageLoading(false);
          return;
        }
        const [barberData, serviceData] = await Promise.all([
          fetchBarbersWithStatus(shopData.id),
          fetchShopServices(shopData.id),
        ]);
        if (!active) return;
        setShop(shopData);
        setBarbers(barberData);
        setServices(serviceData);
      } catch (err) {
        console.error('Failed to load shop', err);
      } finally {
        if (active) setPageLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [shopSlug]);

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration_minutes, 0);

  const toggleService = (service: Service) => {
    setSelectedServices(prev =>
      prev.some(s => s.id === service.id)
        ? prev.filter(s => s.id !== service.id)
        : [...prev, service]
    );
  };

  const handleConfirmBooking = async () => {
    if (!shop || !selectedBarber || selectedServices.length === 0) return;
    setBookingError(null);
    setLoading(true);
    try {
      const scheduledIso =
        bookingMode === 'scheduled' && selectedDate && selectedTime
          ? new Date(`${selectedDate} ${selectedTime}`).toISOString()
          : null;
      const notes =
        selectedServices.length > 1
          ? `Services: ${selectedServices.map(s => s.name).join(', ')}`
          : null;

      const result = await createBookingViaRPC({
        shopId: shop.id,
        barberId: selectedBarber.id,
        serviceId: selectedServices[0].id,
        customerName: currentUser.name || 'Customer',
        customerPhone: currentUser.phone || 'Not provided',
        bookingType: bookingMode,
        source: 'app',
        scheduledAt: scheduledIso,
        notes,
      });

      setConfirmedToken(result.token_number);
      setConfirmedWait(result.estimated_wait_minutes);
      setBookingConfirmed(true);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Unable to confirm booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="empty-state" style={{ padding: 'var(--space-10)' }}>
        <AlertCircle size={40} color="var(--danger)" />
        <h3 className="empty-state-title">Shop Not Found</h3>
        <Link href="/customer/home" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
          Back to Shops
        </Link>
      </div>
    );
  }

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
              <span className="token token-active" style={{ fontSize: 'var(--text-2xl)' }}>#{confirmedToken}</span>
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
              <span className="confirm-label">Services</span>
              <div style={{ textAlign: 'right' }}>
                {selectedServices.map(s => (
                  <div key={s.id} style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                    {s.icon} {s.name}
                  </div>
                ))}
              </div>
            </div>
            <div className="confirm-row">
              <span className="confirm-label">Total Duration</span>
              <span style={{ fontWeight: 600 }}>{formatDuration(totalDuration)}</span>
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
                    ~{confirmedWait || selectedBarber?.estimated_wait || 0}<span className="eta-unit" style={{ fontSize: 'var(--text-sm)' }}>min</span>
                  </span>
                </div>
                <div className="confirm-row">
                  <span className="confirm-label">Customers Ahead</span>
                  <span style={{ fontWeight: 600 }}>{selectedBarber?.queue_length}</span>
                </div>
              </>
            )}
            <div className="confirm-row">
              <span className="confirm-label">Total Price</span>
              <span style={{ fontWeight: 700, color: 'var(--primary-light)' }}>
                {formatPrice(totalPrice)}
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

        {/* Step: Service Selection — Multi-select */}
        {step === 'service' && (
          <div className="animate-fadeInUp">
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>Select Services</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)', fontSize: 'var(--text-sm)' }}>
              With {selectedBarber?.display_name} &mdash; pick one or more
            </p>

            <div className="service-list">
              {services.map(service => {
                const isSelected = selectedServices.some(s => s.id === service.id);
                return (
                  <div
                    key={service.id}
                    className={cn('service-option service-option-multi', isSelected && 'selected')}
                    onClick={() => toggleService(service)}
                  >
                    {/* Custom checkbox */}
                    <div className={cn('svc-checkbox', isSelected && 'svc-checkbox-checked')}>
                      {isSelected && (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>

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
                );
              })}
            </div>

            {/* Sticky summary bar */}
            <div className={cn('service-summary-bar', selectedServices.length > 0 && 'service-summary-bar-visible')}>
              <div className="service-summary-info">
                <div className="service-summary-count">
                  {selectedServices.length} service{selectedServices.length !== 1 ? 's' : ''} selected
                </div>
                <div className="service-summary-meta">
                  <span><Clock size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />{formatDuration(totalDuration)}</span>
                  <span className="service-summary-dot" />
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{formatPrice(totalPrice)}</span>
                </div>
              </div>
              <button
                className="btn btn-primary"
                disabled={selectedServices.length === 0}
                onClick={() => setStep('mode')}
              >
                Continue
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step: Booking Mode */}
        {step === 'mode' && (
          <div className="animate-fadeInUp">
            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-2)' }}>How Do You Want to Book?</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)', fontSize: 'var(--text-sm)' }}>
              {selectedServices.map(s => s.name).join(' + ')} with {selectedBarber?.display_name}
            </p>

            <div className="mode-options">
              <div
                className={cn('mode-card card card-interactive', bookingMode === 'queue' && 'card-highlight')}
                onClick={() => setBookingMode('queue')}
              >
                <div className="mode-icon" style={{ background: 'rgba(117, 125, 111, 0.22)' }}>
                  <Zap size={28} color="var(--secondary-light)" />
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
                <div className="mode-icon" style={{ background: 'rgba(109, 8, 8, 0.25)' }}>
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
                <div className="confirm-row" style={{ alignItems: 'flex-start' }}>
                  <span>Services</span>
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {selectedServices.map(s => (
                      <div key={s.id} style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <strong>{s.icon} {s.name}</strong>
                        <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{formatPrice(s.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="confirm-row">
                  <span>Total Duration</span>
                  <strong>{formatDuration(totalDuration)}</strong>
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
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            {bookingError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 'var(--space-3)', marginBottom: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)', color: 'var(--danger)', fontSize: 'var(--text-sm)' }}>
                <AlertCircle size={16} />
                <span>{bookingError}</span>
              </div>
            )}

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

        /* Service list — multi-select */
        .service-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          padding-bottom: 100px; /* space for summary bar */
        }

        .service-option-multi {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: var(--space-3);
        }

        .svc-checkbox {
          width: 22px;
          height: 22px;
          border-radius: 6px;
          border: 2px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all var(--transition-fast);
          background: var(--bg-elevated);
        }

        .svc-checkbox-checked {
          background: var(--primary);
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-glow);
        }

        /* Summary bar */
        .service-summary-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: var(--bg-elevated);
          border-top: 1px solid var(--border);
          padding: var(--space-4) var(--space-6);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-4);
          box-shadow: 0 -4px 24px rgba(109,8,8,0.10);
          transform: translateY(100%);
          transition: transform var(--transition-slow);
          z-index: var(--z-sticky);
        }

        .service-summary-bar-visible {
          transform: translateY(0);
        }

        .service-summary-info {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .service-summary-count {
          font-weight: 700;
          font-size: var(--text-sm);
          color: var(--text-primary);
        }

        .service-summary-meta {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--text-muted);
        }

        .service-summary-dot {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--border);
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
