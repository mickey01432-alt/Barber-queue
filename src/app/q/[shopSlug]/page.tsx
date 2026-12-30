'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Scissors, Phone, User, Clock, Zap, CheckCircle2,
  Calendar, Star, MapPin, ArrowRight, AlertCircle
} from 'lucide-react';
import {
  fetchShopBySlug,
  fetchBarbersWithStatus,
  fetchShopServices,
  createBookingViaRPC,
} from '@/lib/data-service';
import { formatPrice, formatDuration, getInitials, cn } from '@/lib/utils';
import { ShopWithDistance, BarberWithStatus, Service, BookingType } from '@/types';

export default function QRShopBookingPage() {
  const params = useParams();
  const shopSlug = (params.shopSlug as string) || 'royal-cuts-salon';

  const [shop, setShop] = useState<ShopWithDistance | null>(null);
  const [barbers, setBarbers] = useState<BarberWithStatus[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  const [step, setStep] = useState<'contact' | 'selection' | 'success'>('contact');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedBarber, setSelectedBarber] = useState<BarberWithStatus | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [bookingMode, setBookingMode] = useState<BookingType>('queue');
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [generatedToken, setGeneratedToken] = useState<number>(101);
  const [estimatedWait, setEstimatedWait] = useState<number>(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const shopData = await fetchShopBySlug(shopSlug);
        if (!active) return;
        if (!shopData) {
          setPageError('Shop not found or currently unavailable.');
          setPageLoading(false);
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
        setSelectedBarber(barberData[0] ?? null);
        setSelectedService(serviceData[0] ?? null);
      } catch {
        if (active) setPageError('Unable to load shop details right now.');
      } finally {
        if (active) setPageLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [shopSlug]);

  const handleJoinQueue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop || !selectedBarber || !selectedService || !name.trim() || !phone.trim()) return;
    setSubmitError(null);
    setLoading(true);

    try {
      const result = await createBookingViaRPC({
        shopId: shop.id,
        barberId: selectedBarber.id,
        serviceId: selectedService.id,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        bookingType: bookingMode,
        source: 'qr',
      });
      setGeneratedToken(result.token_number);
      setEstimatedWait(result.estimated_wait_minutes);
      setStep('success');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not join queue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="qr-booking-page">
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }

  if (pageError || !shop) {
    return (
      <div className="qr-booking-page">
        <div className="card card-solid text-center" style={{ padding: 'var(--space-8)', maxWidth: 420 }}>
          <AlertCircle size={40} color="var(--danger)" style={{ margin: '0 auto var(--space-4)' }} />
          <h2 style={{ marginBottom: 'var(--space-2)' }}>Shop Unavailable</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-6)' }}>
            {pageError || 'This booking link is no longer active.'}
          </p>
          <Link href="/" className="btn btn-primary">Go Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="qr-booking-page">
      <div className="qr-bg">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
      </div>

      <div className="qr-container">
        <div className="qr-header text-center">
          <div className="header-logo" style={{ justifyContent: 'center', marginBottom: 'var(--space-2)' }}>
            <div className="header-logo-icon">
              <Scissors size={20} />
            </div>
            <span>Mera <span className="text-gradient">Number</span></span>
          </div>
          <span className="badge badge-live">
            <span className="status-dot status-dot-online status-dot-pulse"></span>
            Instant QR Booking — No App Required
          </span>
        </div>

        <div className="card qr-shop-card animate-fadeInUp">
          <div className="flex items-center gap-4">
            <div className="qr-shop-icon">
              <Scissors size={24} color="var(--primary-light)" />
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 800 }}>{shop.name}</h2>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                {shop.address}
              </p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1" style={{ fontSize: 'var(--text-xs)', color: 'var(--warning)', fontWeight: 700 }}>
                <Star size={12} className="star star-filled" />
                {shop.rating}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                ~{shop.current_wait_minutes}m wait
              </div>
            </div>
          </div>
        </div>

        {step === 'contact' && (
          <form onSubmit={e => { e.preventDefault(); if (name.trim() && phone.trim()) setStep('selection'); }} className="card card-solid animate-fadeInUp" style={{ padding: 'var(--space-6)' }}>
            <h3 style={{ fontSize: 'var(--text-base)', marginBottom: 'var(--space-2)' }}>Step 1: Your Details</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-5)' }}>
              Enter your name and mobile number to reserve your live queue token.
            </p>

            <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
              <label className="input-label">Your Name</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group" style={{ marginBottom: 'var(--space-6)' }}>
              <label className="input-label">Mobile Number</label>
              <div className="input-with-icon">
                <Phone size={18} className="input-icon" />
                <input
                  type="tel"
                  className="input"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              Continue to Services
              <ArrowRight size={18} />
            </button>
          </form>
        )}

        {step === 'selection' && (
          <form onSubmit={handleJoinQueue} className="card card-solid animate-fadeInUp" style={{ padding: 'var(--space-6)' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: 'var(--text-base)' }}>Step 2: Choose Barber &amp; Service</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('contact')}>Edit Details</button>
            </div>

            {submitError && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--danger)', fontSize: 'var(--text-xs)', padding: 'var(--space-3)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>
                <AlertCircle size={14} /> {submitError}
              </div>
            )}

            <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Select Preferred Barber</label>
            <div className="qr-barbers-grid" style={{ marginBottom: 'var(--space-5)' }}>
              {barbers.map(barber => (
                <div
                  key={barber.id}
                  className={cn('card card-interactive qr-barber-chip', selectedBarber?.id === barber.id && 'selected')}
                  onClick={() => setSelectedBarber(barber)}
                >
                  <div className="avatar avatar-sm">{getInitials(barber.display_name)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-xs)' }} className="truncate">{barber.display_name}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>~{barber.estimated_wait}m wait</div>
                  </div>
                  {barber.is_on_break ? (
                    <span className="badge badge-warning" style={{ fontSize: '9px' }}>Break</span>
                  ) : (
                    <span className="badge badge-success" style={{ fontSize: '9px' }}>Active</span>
                  )}
                </div>
              ))}
            </div>

            <label className="input-label" style={{ marginBottom: 'var(--space-2)', display: 'block' }}>Select Service</label>
            <div className="qr-services-grid" style={{ marginBottom: 'var(--space-5)' }}>
              {services.map(svc => (
                <div
                  key={svc.id}
                  className={cn('service-option', selectedService?.id === svc.id && 'selected')}
                  onClick={() => setSelectedService(svc)}
                  style={{ padding: 'var(--space-3)' }}
                >
                  <div className="service-option-info">
                    <div className="service-option-name" style={{ fontSize: 'var(--text-sm)' }}>
                      <span style={{ marginRight: 6 }}>{svc.icon}</span>
                      {svc.name}
                    </div>
                    <div className="service-option-duration" style={{ fontSize: 'var(--text-xs)' }}>
                      <Clock size={10} style={{ marginRight: 3 }} />
                      {formatDuration(svc.duration_minutes)}
                    </div>
                  </div>
                  <div className="service-option-price" style={{ fontSize: 'var(--text-sm)' }}>
                    {formatPrice(svc.price)}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mb-6">
              <button
                type="button"
                className={cn('btn', bookingMode === 'queue' ? 'btn-primary' : 'btn-outline')}
                style={{ flex: 1 }}
                onClick={() => setBookingMode('queue')}
              >
                <Zap size={14} /> Live Queue
              </button>
              <button
                type="button"
                className={cn('btn', bookingMode === 'scheduled' ? 'btn-primary' : 'btn-outline')}
                style={{ flex: 1 }}
                onClick={() => setBookingMode('scheduled')}
              >
                <Calendar size={14} /> Schedule
              </button>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-xl"
              style={{ width: '100%' }}
              disabled={loading || !selectedBarber || !selectedService}
            >
              {loading ? (
                <span className="spinner" style={{ width: 20, height: 20 }}></span>
              ) : (
                <>Get Queue Token <CheckCircle2 size={18} /></>
              )}
            </button>
          </form>
        )}

        {step === 'success' && selectedBarber && selectedService && (
          <div className="card card-solid animate-scaleIn text-center" style={{ padding: 'var(--space-8)' }}>
            <div className="confirm-icon" style={{ marginBottom: 'var(--space-4)' }}>
              <CheckCircle2 size={56} color="var(--success)" style={{ margin: '0 auto' }} />
            </div>

            <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-1)' }}>You&apos;re in the Queue!</h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-6)' }}>
              Keep this token number handy for <strong>{name}</strong> ({phone}).
            </p>

            <div className="card" style={{ background: 'var(--bg-surface)', padding: 'var(--space-5)', marginBottom: 'var(--space-6)', textAlign: 'left' }}>
              <div className="flex justify-between items-center mb-3">
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Token Number</span>
                <span className="token token-active" style={{ fontSize: 'var(--text-2xl)' }}>#{generatedToken}</span>
              </div>
              <hr className="divider" />
              <div className="flex justify-between items-center mb-2" style={{ fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Barber</span>
                <strong>{selectedBarber.display_name}</strong>
              </div>
              <div className="flex justify-between items-center mb-2" style={{ fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Service</span>
                <strong>{selectedService.name}</strong>
              </div>
              <div className="flex justify-between items-center mb-2" style={{ fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Estimated Wait</span>
                <strong className="text-gradient">~{estimatedWait} minutes</strong>
              </div>
              <div className="flex justify-between items-center" style={{ fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--text-muted)' }}>Pay at Shop</span>
                <strong style={{ color: 'var(--primary-light)' }}>{formatPrice(selectedService.price)}</strong>
              </div>
            </div>

            <div className="flex gap-3">
              <Link href="/customer/bookings" className="btn btn-primary btn-lg" style={{ flex: 1 }}>
                Track Live Queue
              </Link>
              <Link href="/" className="btn btn-outline btn-lg">
                Home
              </Link>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .qr-booking-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-4);
          position: relative;
          overflow: hidden;
        }
        .qr-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .orb-1 {
          width: 500px;
          height: 500px;
          background: rgba(109, 8, 8, 0.35);
          top: -150px;
          left: -150px;
        }
        .orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(117, 125, 111, 0.25);
          bottom: -150px;
          right: -150px;
        }
        .qr-container {
          width: 100%;
          max-width: 500px;
          position: relative;
          z-index: 1;
        }
        .qr-header {
          margin-bottom: var(--space-4);
        }
        .qr-shop-card {
          padding: var(--space-4);
          margin-bottom: var(--space-4);
        }
        .qr-shop-icon {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-md);
          background: rgba(109, 8, 8, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .qr-barbers-grid {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        .qr-barber-chip {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-2) var(--space-3);
          border: 1px solid var(--border);
          transition: all var(--transition-fast);
        }
        .qr-barber-chip.selected {
          border-color: var(--primary-light);
          background: rgba(109, 8, 8, 0.22);
          box-shadow: 0 0 0 1px var(--primary-light);
        }
        .qr-services-grid {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
      `}</style>
    </div>
  );
}
