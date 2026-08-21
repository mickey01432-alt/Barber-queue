'use client';

import { useState } from 'react';
import {
  Scissors, Plus, Star, Users, Clock, Coffee,
  MoreVertical, Edit2, Trash2, CheckCircle2, XCircle
} from 'lucide-react';
import { mockBarbers } from '@/lib/mock-data';
import { getInitials, cn } from '@/lib/utils';
import { BarberWithStatus } from '@/types';

export default function ShopBarbersPage() {
  const [barbers, setBarbers] = useState<BarberWithStatus[]>(mockBarbers);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBarberName, setNewBarberName] = useState('');
  const [newBarberSpecialty, setNewBarberSpecialty] = useState('');

  const handleAddBarber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBarberName) return;

    const newBarber: BarberWithStatus = {
      id: `barber-${Date.now()}`,
      user_id: `user-${Date.now()}`,
      shop_id: 'shop-1',
      display_name: newBarberName,
      avatar_url: null,
      bio: 'Professional stylist & barber',
      rating: 5.0,
      total_ratings: 0,
      is_available: true,
      is_on_break: false,
      break_until: null,
      is_on_leave: false,
      leave_until: null,
      specialties: newBarberSpecialty ? [newBarberSpecialty] : ['Haircut', 'Beard Styling'],
      years_experience: 3,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      barber_status: {
        barber_id: `barber-${Date.now()}`,
        current_booking_id: null,
        status: 'idle',
        current_service_started_at: null,
        break_started_at: null,
        break_duration_minutes: null,
        updated_at: new Date().toISOString(),
      },
      queue_length: 0,
      estimated_wait: 0,
      services: [],
    };

    setBarbers([newBarber, ...barbers]);
    setNewBarberName('');
    setNewBarberSpecialty('');
    setShowAddModal(false);
  };

  const handleToggleBreak = (barberId: string) => {
    setBarbers(barbers.map(b => {
      if (b.id === barberId) {
        const nextBreak = !b.is_on_break;
        return {
          ...b,
          is_on_break: nextBreak,
          barber_status: b.barber_status ? {
            ...b.barber_status,
            status: nextBreak ? 'on_break' : 'idle',
          } : null,
        };
      }
      return b;
    }));
  };

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Barbers</h1>
          <p className="page-subtitle">Add, edit, and track shop barber team & availability</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          Add New Barber
        </button>
      </div>

      <div className="grid grid-3 stagger-children">
        {barbers.map(barber => {
          const isServing = barber.barber_status?.status === 'serving';
          const isOnBreak = barber.is_on_break;
          const isOnLeave = barber.is_on_leave;

          return (
            <div key={barber.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="avatar avatar-lg" style={{ fontSize: 'var(--text-base)' }}>
                    {getInitials(barber.display_name)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{barber.display_name}</h3>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {barber.years_experience} yrs exp • {barber.bio}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4 flex-wrap">
                {barber.specialties.map(spec => (
                  <span key={spec} className="badge badge-primary" style={{ fontSize: '10px' }}>
                    {spec}
                  </span>
                ))}
              </div>

              <div className="card card-solid" style={{ padding: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                <div className="grid grid-3 text-center">
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Rating</div>
                    <div className="flex items-center justify-center gap-1" style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                      <Star size={12} className="star star-filled" />
                      {barber.rating}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Queue</div>
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--secondary)' }}>
                      {barber.queue_length}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Wait</div>
                    <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--warning)' }}>
                      ~{barber.estimated_wait}m
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-border-light">
                <span className={`badge ${
                  isOnLeave ? 'badge-danger' :
                  isOnBreak ? 'badge-warning' :
                  isServing ? 'badge-info' : 'badge-success'
                }`}>
                  {isOnLeave ? 'On Leave' : isOnBreak ? 'On Break' : isServing ? 'Serving' : 'Available'}
                </span>

                <div className="flex gap-2">
                  <button
                    className={`btn btn-sm ${isOnBreak ? 'btn-success' : 'btn-outline'}`}
                    onClick={() => handleToggleBreak(barber.id)}
                  >
                    <Coffee size={12} />
                    {isOnBreak ? 'End Break' : 'Break'}
                  </button>
                  <button
                    className="btn btn-sm btn-ghost"
                    style={{ color: 'var(--danger)' }}
                    onClick={() => setBarbers(barbers.filter(b => b.id !== barber.id))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Barber</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddBarber}>
              <div className="modal-body">
                <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
                  <label className="input-label">Full Name</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Vikramaditya Singh"
                    value={newBarberName}
                    onChange={e => setNewBarberName(e.target.value)}
                    required
                  />
                </div>
                <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
                  <label className="input-label">Primary Specialty</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Skin Fades & Beard Sculpting"
                    value={newBarberSpecialty}
                    onChange={e => setNewBarberSpecialty(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Barber</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
