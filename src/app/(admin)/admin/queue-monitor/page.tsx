'use client';

import { Activity, Clock, Users, Scissors, Store, RefreshCw } from 'lucide-react';
import { mockShops, mockBarbers } from '@/lib/mock-data';
import { getInitials } from '@/lib/utils';
import { useState } from 'react';

export default function AdminQueueMonitorPage() {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Real-Time Queue Monitor</h1>
          <p className="page-subtitle">Live city-wide queue status, delay detection & active shop throughput</p>
        </div>
        <button className="btn btn-outline" onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh Live Feeds'}
        </button>
      </div>

      <div className="grid grid-3 stagger-children">
        {mockShops.map(shop => {
          const shopBarbers = mockBarbers.filter(b => b.shop_id === shop.id);
          const isBusy = shop.current_wait_minutes > 30;

          return (
            <div key={shop.id} className="card card-solid">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{shop.name}</h3>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{shop.address}</div>
                </div>
                <span className={`badge ${isBusy ? 'badge-warning' : 'badge-live'}`}>
                  {isBusy ? 'High Traffic' : 'Normal'}
                </span>
              </div>

              <div className="grid grid-3 text-center my-4 py-3 bg-bg-surface rounded-lg">
                <div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Wait Time</div>
                  <div style={{ fontWeight: 800, color: 'var(--warning)' }}>~{shop.current_wait_minutes}m</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>In Queue</div>
                  <div style={{ fontWeight: 800, color: 'var(--secondary)' }}>{shop.queue_length}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Barbers</div>
                  <div style={{ fontWeight: 800, color: 'var(--success)' }}>{shop.active_barbers}</div>
                </div>
              </div>

              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                Active Barbers Status
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {shopBarbers.map(b => (
                  <div key={b.id} className="flex justify-between items-center text-xs p-2 bg-bg-surface rounded">
                    <span style={{ fontWeight: 600 }}>{b.display_name}</span>
                    <span className={`badge ${b.is_on_break ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '9px' }}>
                      {b.is_on_break ? 'Break' : 'Serving'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
