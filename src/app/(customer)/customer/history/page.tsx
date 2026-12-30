'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Scissors, Star, ArrowRight } from 'lucide-react';
import { mockServiceHistory } from '@/lib/mock-data';
import { fetchCustomerCompletedBookings } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice, formatDate, getInitials } from '@/lib/utils';

interface HistoryItem {
  id: string;
  barberName: string;
  shopName: string;
  shopSlug: string;
  serviceName: string;
  price: number;
  duration: number;
  createdAt: string;
  rating: number | null;
  review: string | null;
  notes: string | null;
}

const FALLBACK_HISTORY: HistoryItem[] = mockServiceHistory.map(h => ({
  id: h.id,
  barberName: h.barber?.display_name ?? 'Barber',
  shopName: 'Royal Cuts Salon',
  shopSlug: 'royal-cuts-salon',
  serviceName: h.service?.name ?? 'Haircut',
  price: h.price_paid,
  duration: h.duration_actual,
  createdAt: h.created_at,
  rating: h.rating,
  review: h.review,
  notes: h.haircut_notes,
}));

export default function CustomerHistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>(isSupabaseConfigured() ? [] : FALLBACK_HISTORY);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchCustomerCompletedBookings()
      .then(bookings => {
        if (!active) return;
        setItems(
          bookings.map(b => ({
            id: b.id,
            barberName: b.barber?.display_name ?? 'Barber',
            shopName: b.shop?.name ?? 'Barber Shop',
            shopSlug: b.shop?.slug ?? 'royal-cuts-salon',
            serviceName: b.service?.name ?? 'Haircut',
            price: b.service?.price ?? 0,
            duration: b.service?.duration_minutes ?? 20,
            createdAt: b.created_at,
            rating: null,
            review: null,
            notes: b.notes || null,
          }))
        );
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--space-6)' }}>
      <h1 className="page-title" style={{ marginBottom: 'var(--space-2)' }}>Haircut History</h1>
      <p className="page-subtitle" style={{ marginBottom: 'var(--space-6)' }}>Your past visits and saved styles</p>

      {items.length > 0 && (
        <div className="card card-highlight" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-8)' }}>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
            Quick Rebook
          </div>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="avatar avatar-md" style={{ fontSize: 'var(--text-sm)' }}>
                {getInitials(items[0].barberName)}
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>Book {items[0].barberName} Again</div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                  {items[0].serviceName} — {formatPrice(items[0].price)}
                </div>
                {items[0].notes && (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--primary-light)', marginTop: 2 }}>
                    Style: {items[0].notes}
                  </div>
                )}
              </div>
            </div>
            <Link href={`/customer/shop/${items[0].shopSlug}`} className="btn btn-primary">
              Book Now <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Scissors size={32} /></div>
          <h3 className="empty-state-title">No Completed Visits Yet</h3>
          <p className="empty-state-description">Once your haircut is complete, it will appear here for easy rebooking.</p>
          <Link href="/customer/home" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
            Find a Shop
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {items.map(h => (
            <div key={h.id} className="card" style={{ padding: 'var(--space-5)' }}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="avatar avatar-lg" style={{ fontSize: 'var(--text-sm)' }}>
                    {getInitials(h.barberName)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{h.serviceName}</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                      {h.barberName} • {h.shopName}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {formatDate(h.createdAt)} • {h.duration} min
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{formatPrice(h.price)}</div>
                </div>
              </div>

              {h.rating && (
                <div className="flex items-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} size={14} className={`star ${s <= h.rating! ? 'star-filled' : ''}`} />
                  ))}
                  {h.review && (
                    <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginLeft: 'var(--space-2)' }}>
                      {h.review}
                    </span>
                  )}
                </div>
              )}

              {h.notes && (
                <div style={{ fontSize: 'var(--text-sm)', padding: 'var(--space-3)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                  <Scissors size={12} style={{ display: 'inline', marginRight: 4 }} />
                  <strong>Notes:</strong> {h.notes}
                </div>
              )}

              <div style={{ marginTop: 'var(--space-3)', display: 'flex', justifyContent: 'flex-end' }}>
                <Link href={`/customer/shop/${h.shopSlug}`} className="btn btn-outline btn-sm">
                  Book Again <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
