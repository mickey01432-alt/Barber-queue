'use client';

import { Bell, CheckCircle2, Clock, Users, AlertTriangle, Coffee, Scissors, Star } from 'lucide-react';
import { mockNotifications } from '@/lib/mock-data';
import { formatRelativeTime, cn } from '@/lib/utils';

export default function NotificationsPage() {
  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--space-6)' }}>
      <h1 className="page-title" style={{ marginBottom: 'var(--space-6)' }}>Notifications</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {mockNotifications.map(n => {
          const icon = n.type === 'near_turn' ? AlertTriangle :
            n.type === 'queue_update' ? Users :
            n.type === 'booking_created' ? CheckCircle2 :
            n.type === 'barber_break' ? Coffee : Bell;
          const Icon = icon;
          const color = n.type === 'near_turn' ? 'var(--warning)' :
            n.type === 'queue_update' ? 'var(--secondary)' :
            n.type === 'booking_created' ? 'var(--success)' : 'var(--primary-light)';

          return (
            <div key={n.id} className={cn('card', !n.is_read && 'card-highlight')} style={{ padding: 'var(--space-4)' }}>
              <div className="flex gap-3">
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div className="flex justify-between items-start">
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{n.title}</div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{formatRelativeTime(n.sent_at)}</span>
                  </div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 2 }}>{n.content}</p>
                  {!n.is_read && <span className="status-dot status-dot-online" style={{ width: 6, height: 6, marginTop: 'var(--space-2)', display: 'inline-block' }}></span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
