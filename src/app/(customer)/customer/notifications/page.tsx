'use client';

import { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Users, AlertTriangle, Coffee } from 'lucide-react';
import { mockNotifications } from '@/lib/mock-data';
import { fetchUserNotifications, markNotificationReadRecord } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatRelativeTime, cn } from '@/lib/utils';

interface NotifItem {
  id: string;
  type: string;
  title: string;
  content: string;
  is_read: boolean;
  sent_at: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotifItem[]>(isSupabaseConfigured() ? [] : mockNotifications);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchUserNotifications()
      .then(data => {
        if (active) setItems(data);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  const handleMarkRead = async (id: string) => {
    setItems(prev => prev.map(n => (n.id === id ? { ...n, is_read: true } : n)));
    await markNotificationReadRecord(id).catch(console.error);
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--space-6)' }}>
      <h1 className="page-title" style={{ marginBottom: 'var(--space-6)' }}>Notifications</h1>

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Bell size={32} /></div>
          <h3 className="empty-state-title">You&apos;re All Caught Up</h3>
          <p className="empty-state-description">Queue updates and booking alerts will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {items.map(n => {
            const Icon =
              n.type === 'near_turn' ? AlertTriangle :
              n.type === 'queue_update' ? Users :
              n.type === 'booking_created' ? CheckCircle2 :
              n.type === 'barber_break' ? Coffee : Bell;
            const color =
              n.type === 'near_turn' ? 'var(--warning)' :
              n.type === 'queue_update' ? 'var(--secondary)' :
              n.type === 'booking_created' ? 'var(--success)' : 'var(--primary-light)';

            return (
              <div
                key={n.id}
                onClick={() => !n.is_read && handleMarkRead(n.id)}
                className={cn('card', !n.is_read && 'card-highlight')}
                style={{ padding: 'var(--space-4)', cursor: n.is_read ? 'default' : 'pointer' }}
              >
                <div className="flex gap-3">
                  <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="flex justify-between items-start">
                      <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{n.title}</div>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                        {formatRelativeTime(n.sent_at)}
                      </span>
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 2 }}>
                      {n.content}
                    </p>
                    {!n.is_read && (
                      <span className="status-dot status-dot-online" style={{ width: 6, height: 6, marginTop: 'var(--space-2)', display: 'inline-block' }}></span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
