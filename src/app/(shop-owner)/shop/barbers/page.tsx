'use client';

import { useState, useEffect } from 'react';
import { Plus, Star, Coffee, Trash2, AlertCircle } from 'lucide-react';
import { mockBarbers } from '@/lib/mock-data';
import {
  fetchBarbersWithStatus,
  createBarberRecord,
  deleteBarberRecord,
  toggleBarberBreakRecord,
} from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getInitials } from '@/lib/utils';
import { BarberWithStatus } from '@/types';

export default function ShopBarbersPage() {
  const currentUser = useCurrentUser();
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');

  const [barbers, setBarbers] = useState<BarberWithStatus[]>(isSupabaseConfigured() ? [] : mockBarbers);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBarberName, setNewBarberName] = useState('');
  const [newBarberSpecialty, setNewBarberSpecialty] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    let active = true;
    fetchBarbersWithStatus(shopId)
      .then(data => {
        if (active) setBarbers(data);
      })
      .catch(err => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load barbers.');
      });
    return () => {
      active = false;
    };
  }, [shopId]);

  const handleAddBarber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBarberName.trim()) return;
    setError(null);
    setSubmitting(true);

    try {
      const created = await createBarberRecord({
        shopId: shopId || 'shop-1',
        displayName: newBarberName.trim(),
        specialty: newBarberSpecialty,
      });
      setBarbers(prev => [created, ...prev]);
      setNewBarberName('');
      setNewBarberSpecialty('');
      setShowAddModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add barber.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleBreak = async (barberId: string) => {
    const target = barbers.find(b => b.id === barberId);
    if (!target) return;
    const nextBreak = !target.is_on_break;

    setBarbers(prev =>
      prev.map(b =>
        b.id === barberId
          ? {
              ...b,
              is_on_break: nextBreak,
              barber_status: b.barber_status
                ? { ...b.barber_status, status: nextBreak ? 'on_break' : 'idle' }
                : null,
            }
          : b
      )
    );

    try {
      await toggleBarberBreakRecord(barberId, nextBreak, 15);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update barber status.');
    }
  };

  const handleDeleteBarber = async (barberId: string) => {
    setError(null);
    const prev = barbers;
    setBarbers(list => list.filter(b => b.id !== barberId));
    try {
      await deleteBarberRecord(barberId);
    } catch (err) {
      setBarbers(prev);
      setError(err instanceof Error ? err.message : 'Failed to remove barber.');
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Barbers</h1>
          <p className="page-subtitle">Add, edit, and track shop barber team &amp; availability</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          Add New Barber
        </button>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 'var(--space-3)', marginBottom: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)', color: 'var(--danger)', fontSize: 'var(--text-sm)' }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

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
                    onClick={() => handleDeleteBarber(barber.id)}
                    aria-label="Remove barber"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {barbers.length === 0 && (
        <div className="empty-state">
          <h3 className="empty-state-title">No Barbers Yet</h3>
          <p className="empty-state-description">Add your first barber to start accepting bookings.</p>
        </div>
      )}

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
                  <label className="input-label">Specialties (comma separated)</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Skin Fades, Beard Sculpting"
                    value={newBarberSpecialty}
                    onChange={e => setNewBarberSpecialty(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Adding…' : 'Add Barber'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
