'use client';

import { useState } from 'react';
import { Briefcase, Plus, Clock, DollarSign, Trash2, Edit2 } from 'lucide-react';
import { mockServices } from '@/lib/mock-data';
import { formatPrice, formatDuration } from '@/lib/utils';
import { Service } from '@/types';

export default function ShopServicesPage() {
  const [services, setServices] = useState<Service[]>(mockServices);
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('20');
  const [category, setCategory] = useState('haircut');

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const newSvc: Service = {
      id: `service-${Date.now()}`,
      shop_id: 'shop-1',
      name,
      description: 'Custom shop service',
      duration_minutes: parseInt(duration),
      price: parseInt(price),
      icon: category === 'haircut' ? '✂️' : category === 'beard' ? '🧔' : '💈',
      is_active: true,
      category: category as any,
      created_at: new Date().toISOString(),
    };

    setServices([...services, newSvc]);
    setName('');
    setPrice('');
    setShowAddModal(false);
  };

  const handleToggleService = (id: string) => {
    setServices(services.map(s => s.id === id ? { ...s, is_active: !s.is_active } : s));
  };

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Services & Pricing</h1>
          <p className="page-subtitle">Configure services, durations, and pricing</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={18} />
          Add Service
        </button>
      </div>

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
                onClick={() => setServices(services.filter(s => s.id !== svc.id))}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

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
                  <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="haircut">Haircut</option>
                    <option value="beard">Beard & Shave</option>
                    <option value="combo">Combo Package</option>
                    <option value="wash">Hair Wash / Spa</option>
                    <option value="styling">Styling & Coloring</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Service</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
