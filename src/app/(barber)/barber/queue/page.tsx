'use client';

import { useState, useEffect, useCallback } from 'react';
import { mockQueueEntries } from '@/lib/mock-data';
import { fetchQueueEntriesForBarber, subscribeToQueueChanges } from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import type { QueueEntry } from '@/types';

export default function BarberQueuePage() {
  const currentUser = useCurrentUser();
  const barberId = currentUser.barber?.id ?? (isSupabaseConfigured() ? '' : 'barber-1');
  const [entries, setEntries] = useState<QueueEntry[]>(isSupabaseConfigured() ? [] : mockQueueEntries);

  const load = useCallback(() => {
    if (!barberId) return;
    fetchQueueEntriesForBarber(barberId)
      .then(setEntries)
      .catch(err => console.error('Failed to load queue', err));
  }, [barberId]);

  useEffect(() => {
    if (!barberId || !isSupabaseConfigured()) return;
    let active = true;
    fetchQueueEntriesForBarber(barberId)
      .then(data => {
        if (active) setEntries(data);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [barberId]);

  useEffect(() => {
    if (!barberId || !isSupabaseConfigured()) return;
    return subscribeToQueueChanges({ barberId }, load);
  }, [barberId, load]);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Queue</h1>
          <p className="page-subtitle">Manage your current queue</p>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state-title">Queue is Empty</h3>
          <p className="empty-state-description">No customers waiting right now.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {entries.map(entry => (
            <div key={entry.id} className="card" style={{ padding: 'var(--space-4)' }}>
              <div className="flex items-center gap-4">
                <div className="queue-position queue-position-waiting" style={{ width: 48, height: 48, fontSize: 'var(--text-lg)' }}>
                  {String(entry.position).padStart(2, '0')}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{entry.booking?.customer_name}</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                    {entry.booking?.service?.name || 'Haircut'} • Token #{entry.booking?.token_number}
                  </div>
                </div>
                <span className={`badge ${entry.status === 'in_service' ? 'badge-success' : 'badge-warning'}`}>
                  {entry.status === 'in_service' ? 'Serving' : `~${entry.estimated_wait_minutes}m`}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
