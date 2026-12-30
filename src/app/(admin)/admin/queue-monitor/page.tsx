'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { mockShops, mockBarbers } from '@/lib/mock-data';
import { fetchAllShops, fetchAllBarbersAdmin } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import type { ShopWithDistance, BarberWithStatus } from '@/types';

export default function AdminQueueMonitorPage() {
  const [shops, setShops] = useState<ShopWithDistance[]>(isSupabaseConfigured() ? [] : mockShops);
  const [barbers, setBarbers] = useState<BarberWithStatus[]>(isSupabaseConfigured() ? [] : mockBarbers);
  const [refreshing, setRefreshing] = useState(false);

  const loadFeeds = useCallback(async () => {
    setRefreshing(true);
    try {
      const [sData, bData] = await Promise.all([fetchAllShops(), fetchAllBarbersAdmin()]);
      setShops(sData);
      setBarbers(bData);
    } catch (err) {
      console.error('Failed to refresh queue monitor', err);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    Promise.all([fetchAllShops(), fetchAllBarbersAdmin()])
      .then(([sData, bData]) => {
        if (!active) return;
        setShops(sData);
        setBarbers(bData);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Real-Time Queue Monitor</h1>
          <p className="page-subtitle">Live city-wide queue status, delay detection &amp; active shop throughput</p>
        </div>
        <button className="btn btn-outline" onClick={loadFeeds} disabled={refreshing}>
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh Live Feeds'}
        </button>
      </div>

      <div className="grid grid-3 stagger-children">
        {shops.map(shop => {
          const shopBarbers = barbers.filter(b => b.shop_id === shop.id);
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

              <div className="grid grid-3 text-center my-4 py-3 rounded-lg" style={{ background: 'var(--bg-surface)' }}>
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
                Barbers Status
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {shopBarbers.length === 0 && (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>No barbers added yet</div>
                )}
                {shopBarbers.map(b => (
                  <div key={b.id} className="flex justify-between items-center text-xs p-2 rounded" style={{ background: 'var(--bg-surface)' }}>
                    <span style={{ fontWeight: 600 }}>{b.display_name}</span>
                    <span className={`badge ${b.is_on_leave ? 'badge-danger' : b.is_on_break ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '9px' }}>
                      {b.is_on_leave ? 'Leave' : b.is_on_break ? 'Break' : 'Active'}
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
