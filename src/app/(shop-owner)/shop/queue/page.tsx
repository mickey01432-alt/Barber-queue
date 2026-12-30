'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Zap, AlertCircle } from 'lucide-react';
import { mockQueueEntries, mockBarbers, mockServices } from '@/lib/mock-data';
import {
  fetchBarbersWithStatus,
  fetchShopServices,
  fetchQueueEntriesForShop,
  createBookingViaRPC,
  subscribeToQueueChanges,
} from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice, getInitials } from '@/lib/utils';
import { BarberWithStatus, QueueEntry, Service } from '@/types';

export default function ShopQueuePage() {
  const currentUser = useCurrentUser();
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');

  const [barbers, setBarbers] = useState<BarberWithStatus[]>(isSupabaseConfigured() ? [] : mockBarbers);
  const [services, setServices] = useState<Service[]>(isSupabaseConfigured() ? [] : mockServices);
  const [entries, setEntries] = useState<QueueEntry[]>(isSupabaseConfigured() ? [] : mockQueueEntries);
  const [showWalkinModal, setShowWalkinModal] = useState(false);
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinBarber, setWalkinBarber] = useState(isSupabaseConfigured() ? '' : mockBarbers[0].id);
  const [walkinService, setWalkinService] = useState(isSupabaseConfigured() ? '' : mockServices[0].id);
  const [walkinError, setWalkinError] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    if (!shopId) return;
    try {
      const [bData, sData, qData] = await Promise.all([
        fetchBarbersWithStatus(shopId),
        fetchShopServices(shopId),
        fetchQueueEntriesForShop(shopId),
      ]);
      setBarbers(bData);
      setServices(sData);
      setEntries(qData);
      setWalkinBarber(prev => prev || bData[0]?.id || '');
      setWalkinService(prev => prev || sData[0]?.id || '');
    } catch (err) {
      console.error('Failed to load shop queue', err);
    }
  }, [shopId]);

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    let active = true;
    Promise.all([
      fetchBarbersWithStatus(shopId),
      fetchShopServices(shopId),
      fetchQueueEntriesForShop(shopId),
    ])
      .then(([bData, sData, qData]) => {
        if (!active) return;
        setBarbers(bData);
        setServices(sData);
        setEntries(qData);
        setWalkinBarber(prev => prev || bData[0]?.id || '');
        setWalkinService(prev => prev || sData[0]?.id || '');
      })
      .catch(err => console.error('Failed to load shop queue', err));
    return () => {
      active = false;
    };
  }, [shopId]);

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    return subscribeToQueueChanges({ shopId }, loadQueue);
  }, [shopId, loadQueue]);

  const handleAddWalkin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkinName.trim() || !walkinBarber || !walkinService) return;
    setWalkinError(null);

    try {
      const result = await createBookingViaRPC({
        shopId: shopId || 'shop-1',
        barberId: walkinBarber,
        serviceId: walkinService,
        customerName: walkinName.trim(),
        customerPhone: walkinPhone.trim() || 'Walk-in',
        bookingType: 'walkin',
        source: 'walkin',
      });

      if (!isSupabaseConfigured() && result.queue_entry) {
        setEntries(prev => [...prev, result.queue_entry!]);
      } else {
        await loadQueue();
      }

      setWalkinName('');
      setWalkinPhone('');
      setShowWalkinModal(false);
    } catch (err) {
      setWalkinError(err instanceof Error ? err.message : 'Unable to add walk-in.');
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Queue Management</h1>
          <p className="page-subtitle">Shop-wide unified queue for online &amp; walk-in customers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowWalkinModal(true)}>
          <Plus size={18} />
          Add Walk-in Customer
        </button>
      </div>

      {barbers.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state-title">No Barbers Configured</h3>
          <p className="empty-state-description">Add barbers to your shop to see live queue lanes here.</p>
        </div>
      ) : (
        <div className="grid grid-3 stagger-children mb-8">
          {barbers.map(barber => {
            const barberQueue = entries.filter(e => e.barber_id === barber.id);
            const current = barberQueue.find(e => e.status === 'in_service');
            const waiting = barberQueue.filter(e => e.status === 'waiting');

            return (
              <div key={barber.id} className="card card-solid">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <div className="avatar avatar-sm">{getInitials(barber.display_name)}</div>
                    <div>
                      <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>{barber.display_name}</h3>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{waiting.length} waiting</div>
                    </div>
                  </div>
                  <span className={`badge ${barber.is_on_break ? 'badge-warning' : 'badge-success'}`}>
                    {barber.is_on_break ? 'Break' : 'Active'}
                  </span>
                </div>

                <div style={{ marginBottom: 'var(--space-4)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                    Now Serving
                  </div>
                  {current ? (
                    <div className="card" style={{ background: 'rgba(117, 125, 111, 0.18)', border: '1px solid rgba(117, 125, 111, 0.35)', padding: 'var(--space-3)' }}>
                      <div className="flex justify-between items-center">
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{current.booking?.customer_name}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Token #{current.booking?.token_number}</div>
                        </div>
                        <span className="badge badge-live">Serving</span>
                      </div>
                    </div>
                  ) : (
                    <div className="card" style={{ padding: 'var(--space-3)', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>
                      Idle / Waiting for next
                    </div>
                  )}
                </div>

                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                  Waiting ({waiting.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', maxHeight: 220, overflowY: 'auto' }}>
                  {waiting.map(w => (
                    <div key={w.id} className="card" style={{ padding: 'var(--space-2) var(--space-3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="flex items-center gap-2">
                        <span className="token" style={{ fontSize: '10px', padding: '2px 6px' }}>#{w.booking?.token_number}</span>
                        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>{w.booking?.customer_name}</span>
                      </div>
                      <span className="badge badge-info" style={{ fontSize: '9px' }}>~{w.estimated_wait_minutes}m</span>
                    </div>
                  ))}
                  {waiting.length === 0 && (
                    <div style={{ textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', padding: 'var(--space-2)' }}>No customers waiting</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showWalkinModal && (
        <div className="modal-backdrop" onClick={() => setShowWalkinModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><Zap size={18} style={{ display: 'inline', color: 'var(--warning)', marginRight: 6 }} />Add Walk-in Customer</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowWalkinModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddWalkin}>
              <div className="modal-body">
                {walkinError && (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--danger)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-3)' }}>
                    <AlertCircle size={14} /> {walkinError}
                  </div>
                )}
                <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
                  <label className="input-label">Customer Name</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Alok Verma"
                    value={walkinName}
                    onChange={e => setWalkinName(e.target.value)}
                    required
                  />
                </div>
                <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
                  <label className="input-label">Phone (Optional)</label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="+91 98765 43210"
                    value={walkinPhone}
                    onChange={e => setWalkinPhone(e.target.value)}
                  />
                </div>
                <div className="grid grid-2" style={{ marginBottom: 'var(--space-4)' }}>
                  <div className="input-group">
                    <label className="input-label">Assign Barber</label>
                    <select className="input" value={walkinBarber} onChange={e => setWalkinBarber(e.target.value)}>
                      {barbers.map(b => (
                        <option key={b.id} value={b.id}>{b.display_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Service</label>
                    <select className="input" value={walkinService} onChange={e => setWalkinService(e.target.value)}>
                      {services.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({formatPrice(s.price)})</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowWalkinModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Generate Token &amp; Queue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
