'use client';

import { useState } from 'react';
import {
  Users, Plus, Clock, Scissors, Play, CheckCircle2,
  SkipForward, Phone, AlertTriangle, Zap
} from 'lucide-react';
import { mockQueueEntries, mockBarbers, mockServices } from '@/lib/mock-data';
import { formatPrice, formatTime, getInitials } from '@/lib/utils';
import { QueueEntry } from '@/types';

export default function ShopQueuePage() {
  const [entries, setEntries] = useState<QueueEntry[]>(mockQueueEntries);
  const [showWalkinModal, setShowWalkinModal] = useState(false);
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinBarber, setWalkinBarber] = useState(mockBarbers[0].id);
  const [walkinService, setWalkinService] = useState(mockServices[0].id);

  const handleAddWalkin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkinName) return;

    const newEntry: QueueEntry = {
      id: `queue-${Date.now()}`,
      booking_id: `booking-${Date.now()}`,
      barber_id: walkinBarber,
      shop_id: 'shop-1',
      position: entries.length + 1,
      status: 'waiting',
      estimated_wait_minutes: 30,
      estimated_start_time: new Date(Date.now() + 30 * 60000).toISOString(),
      joined_at: new Date().toISOString(),
      started_at: null,
      completed_at: null,
      updated_at: new Date().toISOString(),
      booking: {
        id: `booking-${Date.now()}`,
        customer_id: null,
        customer_name: walkinName,
        customer_phone: walkinPhone || '+91 99999 00000',
        shop_id: 'shop-1',
        barber_id: walkinBarber,
        service_id: walkinService,
        booking_type: 'walkin',
        status: 'in_queue',
        token_number: Math.floor(Math.random() * 800) + 100,
        scheduled_at: null,
        estimated_start: null,
        actual_start: null,
        actual_end: null,
        source: 'walkin',
        notes: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    };

    setEntries([...entries, newEntry]);
    setWalkinName('');
    setWalkinPhone('');
    setShowWalkinModal(false);
  };

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Live Queue Management</h1>
          <p className="page-subtitle">Shop-wide unified queue for online & walk-in customers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowWalkinModal(true)}>
          <Plus size={18} />
          Add Walk-in Customer
        </button>
      </div>

      {/* Barber Queue Lanes */}
      <div className="grid grid-3 stagger-children mb-8">
        {mockBarbers.map(barber => {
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

              {/* Serving */}
              <div style={{ marginBottom: 'var(--space-4)' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                  Now Serving
                </div>
                {current ? (
                  <div className="card" style={{ background: 'rgba(0, 206, 201, 0.08)', border: '1px solid rgba(0, 206, 201, 0.3)', padding: 'var(--space-3)' }}>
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

              {/* Waiting List */}
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                Waiting ({waiting.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', maxHeight: 220, overflowY: 'auto' }}>
                {waiting.map((w, idx) => (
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

      {/* Add Walkin Modal */}
      {showWalkinModal && (
        <div className="modal-backdrop" onClick={() => setShowWalkinModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><Zap size={18} style={{ display: 'inline', color: 'var(--warning)', marginRight: 6 }} />Add Walk-in Customer</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowWalkinModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddWalkin}>
              <div className="modal-body">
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
                  <label className="input-label">Phone (Optional for WhatsApp updates)</label>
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
                      {mockBarbers.map(b => (
                        <option key={b.id} value={b.id}>{b.display_name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Service</label>
                    <select className="input" value={walkinService} onChange={e => setWalkinService(e.target.value)}>
                      {mockServices.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({formatPrice(s.price)})</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowWalkinModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Generate Token & Queue</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
