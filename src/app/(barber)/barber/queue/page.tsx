'use client';
import { Users, Clock } from 'lucide-react';
import { mockQueueEntries, mockServices } from '@/lib/mock-data';
import { formatPrice, getInitials } from '@/lib/utils';

export default function BarberQueuePage() {
  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div><h1 className="page-title">My Queue</h1><p className="page-subtitle">Manage your current queue</p></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {mockQueueEntries.map(entry => (
          <div key={entry.id} className="card" style={{ padding: 'var(--space-4)' }}>
            <div className="flex items-center gap-4">
              <div className="queue-position queue-position-waiting" style={{ width: 48, height: 48, fontSize: 'var(--text-lg)' }}>
                {String(entry.position).padStart(2, '0')}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{entry.booking?.customer_name}</div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                  {mockServices.find(s => s.id === entry.booking?.service_id)?.name} • Token #{entry.booking?.token_number}
                </div>
              </div>
              <span className={`badge ${entry.status === 'in_service' ? 'badge-success' : 'badge-warning'}`}>
                {entry.status === 'in_service' ? 'Serving' : `~${entry.estimated_wait_minutes}m`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
