'use client';

import { useState, useEffect } from 'react';
import { Plus, Clock, Trash2, AlertCircle } from 'lucide-react';
import { mockServices } from '@/lib/mock-data';
import {
  fetchAllShopServices,
  createServiceRecord,
  updateServiceRecord,
  deleteServiceRecord,
} from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatPrice, formatDuration } from '@/lib/utils';
import { Service, ServiceCategory } from '@/types';

export default function ShopServicesPage() {
  const currentUser = useCurrentUser();
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');

  const [services, setServices] = useState<Service[]>(isSupabaseConfigured() ? [] : mockServices);
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('20');
  const [category, setCategory] = useState<ServiceCategory>('haircut');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    let active = true;
    fetchAllShopServices(shopId)
      .then(data => {
        if (active) setServices(data);
      })
      .catch(err => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load services.');
      });
    return () => {
      active = false;
    };
  }, [shopId]);

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) return;
    setError(null);
    setSubmitting(true);

    try {
      const created = await createServiceRecord({
        shopId: shopId || 'shop-1',
        name: name.trim(),
        price: parseInt(price, 10),
        durationMinutes: parseInt(duration, 10),
        category,
      });
      setServices(prev => [...prev, created]);
      setName('');
      setPrice('');
      setShowAddModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add service.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleService = async (id: string) => {
    const target = services.find(s => s.id === id);
    if (!target) return;
    const nextActive = !target.is_active;

    setServices(prev => prev.map(s => (s.id === id ? { ...s, is_active: nextActive } : s)));
    try {
      await updateServiceRecord(id, { is_active: nextActive });
    } catch (err) {
      setServices(prev => prev.map(s => (s.id === id ? { ...s, is_active: !nextActive } : s)));
      setError(err instanceof Error ? err.message : 'Failed to update service.');
    }
  };

  const handleDeleteService = async (id: string) => {
    setError(null);
    const prev = services;
    setServices(list => list.filter(s => s.id !== id));
    try {
      await deleteServiceRecord(id);
    } catch (err) {
      setServices(prev);
      setError(err instanceof Error ? err.message : 'Cannot delete service (it may be linked to existing bookings).');
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Services &amp; Pricing</h1>
          <p className="page-subtitle">Configure services, durations, and pricing</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          Add Service
        </button>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 'var(--space-3)', marginBottom: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)', color: 'var(--danger)', fontSize: 'var(--text-sm)' }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

      <div className="grid grid-3 stagger-children">
        {services.map(svc => (
          <div key={svc.id} className="card" style={{ opacity: svc.is_active ? 1 : 0.6 }}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div style={{ fontSize: 'var(--text-3xl)' }}>{svc.icon}</div>
                <div>
                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{svc.name}</h3>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{svc.description}</div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center py-3 border-t border-b border-border-light my-3">
              <div className="flex items-center gap-1 text-sm text-text-muted">
                <Clock size={14} />
                <span>{formatDuration(svc.duration_minutes)}</span>
              </div>
              <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--primary-light)' }}>
                {formatPrice(svc.price)}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                className={`btn btn-sm ${svc.is_active ? 'btn-success' : 'btn-outline'}`}
                onClick={() => handleToggleService(svc.id)}
              >
                {svc.is_active ? 'Active' : 'Inactive'}
              </button>
              <button
                className="btn btn-sm btn-ghost"
                style={{ color: 'var(--danger)' }}
                onClick={() => handleDeleteService(svc.id)}
                aria-label="Delete service"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {services.length === 0 && (
        <div className="empty-state">
          <h3 className="empty-state-title">No Services Configured</h3>
          <p className="empty-state-description">Add your first service to let customers book.</p>
        </div>
      )}

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Service</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddService}>
              <div className="modal-body">
                <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
                  <label className="input-label">Service Name</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Royal Beard Spa"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-2" style={{ marginBottom: 'var(--space-4)' }}>
                  <div className="input-group">
                    <label className="input-label">Price (₹)</label>
                    <input
                      type="number"
                      className="input"
                      placeholder="e.g. 250"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Duration (min)</label>
                    <select className="input" value={duration} onChange={e => setDuration(e.target.value)}>
                      <option value="15">15 min</option>
                      <option value="20">20 min</option>
                      <option value="30">30 min</option>
                      <option value="45">45 min</option>
                      <option value="60">60 min</option>
                    </select>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Category</label>
                  <select className="input" value={category} onChange={e => setCategory(e.target.value as ServiceCategory)}>
                    <option value="haircut">Haircut</option>
                    <option value="beard">Beard &amp; Shave</option>
                    <option value="combo">Combo Package</option>
                    <option value="wash">Hair Wash / Spa</option>
                    <option value="styling">Styling &amp; Coloring</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Save Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
