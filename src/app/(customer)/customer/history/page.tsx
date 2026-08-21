'use client';

import { Clock, Scissors, Star, ArrowRight } from 'lucide-react';
import { mockServiceHistory } from '@/lib/mock-data';
import { formatPrice, formatDate, getInitials } from '@/lib/utils';
import Link from 'next/link';

export default function CustomerHistoryPage() {
  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--space-6)' }}>
      <h1 className="page-title" style={{ marginBottom: 'var(--space-2)' }}>Haircut History</h1>
      <p className="page-subtitle" style={{ marginBottom: 'var(--space-6)' }}>Your past visits and saved styles</p>

      {/* Quick Rebook */}
      {mockServiceHistory.length > 0 && (
        <div className="card card-highlight" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-8)' }}>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
            ⚡ Quick Rebook
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="avatar avatar-md" style={{ fontSize: 'var(--text-sm)' }}>
                {getInitials(mockServiceHistory[0].barber?.display_name || '')}
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>
                  Book {mockServiceHistory[0].barber?.display_name} Again
                </div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                  {mockServiceHistory[0].service?.name} — {formatPrice(mockServiceHistory[0].price_paid)}
                </div>
                {mockServiceHistory[0].haircut_notes && (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--primary-light)', marginTop: 2 }}>
                    Style: {mockServiceHistory[0].haircut_notes}
                  </div>
                )}
              </div>
            </div>
            <Link href="/customer/shop/royal-cuts-salon" className="btn btn-primary">
              Book Now <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}

      {/* History List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {mockServiceHistory.map(h => (
          <div key={h.id} className="card" style={{ padding: 'var(--space-5)' }}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="avatar avatar-lg" style={{ fontSize: 'var(--text-sm)' }}>
                  {getInitials(h.barber?.display_name || '')}
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{h.service?.name}</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                    {h.barber?.display_name} • Royal Cuts Salon
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    {formatDate(h.created_at)} • {h.duration_actual} min
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{formatPrice(h.price_paid)}</div>
              </div>
            </div>

            {h.rating && (
              <div className="flex items-center gap-1 mb-2">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} size={14} className={`star ${s <= h.rating! ? 'star-filled' : ''}`} />
                ))}
                {h.review && <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginLeft: 'var(--space-2)' }}>{h.review}</span>}
              </div>
            )}

            {h.haircut_notes && (
              <div style={{ fontSize: 'var(--text-sm)', padding: 'var(--space-3)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                <Scissors size={12} style={{ display: 'inline', marginRight: 4 }} />
                <strong>Style Notes:</strong> {h.haircut_notes}
              </div>
            )}

            <div style={{ marginTop: 'var(--space-3)', display: 'flex', justifyContent: 'flex-end' }}>
              <Link href="/customer/shop/royal-cuts-salon" className="btn btn-outline btn-sm">
                Book Again <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
