'use client';

import { useState, useEffect } from 'react';
import { Search, Star, Plus, X, CheckCircle2, MapPin, Phone, Mail, Store } from 'lucide-react';
import { ShopWithDistance } from '@/types';
import { getInitials } from '@/lib/utils';
import { fetchAllShops, createShopRecord, updateShopRecord } from '@/lib/data-service';
import { useShopStore } from '@/lib/shop-store';

// ── Default operating hours helper ──────────────────────────────────────────
const defaultHours = () =>
  Object.fromEntries(
    ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => [
      day,
      { open: '09:00', close: '21:00', is_closed: false },
    ])
  );

// ── Empty form state ─────────────────────────────────────────────────────────
const EMPTY_FORM = {
  name: '',
  address: '',
  city: '',
  phone: '',
  email: '',
  description: '',
  lat: '',
  lng: '',
};

export default function AdminShopsPage() {
  const { shops: storeShops, addShop, updateShop } = useShopStore();
  const [shops, setShops] = useState<ShopWithDistance[]>(storeShops);
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    fetchAllShops()
      .then(data => {
        if (active) setShops(data);
      })
      .catch(err => console.error('Failed to load shops', err));
    return () => {
      active = false;
    };
  }, []);

  // ── Add-shop modal state ──────────────────────────────────────────────────
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<typeof EMPTY_FORM>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // ── Approve / Suspend ─────────────────────────────────────────────────────
  const handleApprove = async (id: string) => {
    setShops(prev => prev.map(s => s.id === id ? { ...s, status: 'approved' } : s));
    updateShop(id, { status: 'approved' });
    await updateShopRecord(id, { status: 'approved' }).catch(console.error);
  };

  const handleSuspend = async (id: string) => {
    setShops(prev => prev.map(s => s.id === id ? { ...s, status: 'suspended' } : s));
    updateShop(id, { status: 'suspended' });
    await updateShopRecord(id, { status: 'suspended' }).catch(console.error);
  };

  // ── Filtered list ─────────────────────────────────────────────────────────
  const filtered = shops.filter(s => {
    if (filter === 'approved' && s.status !== 'approved') return false;
    if (filter === 'pending' && s.status !== 'pending') return false;
    if (
      search &&
      !s.name.toLowerCase().includes(search.toLowerCase()) &&
      !s.city.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  // ── Form helpers ──────────────────────────────────────────────────────────
  const field = (key: keyof typeof EMPTY_FORM) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [key]: e.target.value }));
      setErrors(er => ({ ...er, [key]: '' }));
    },
  });

  const validate = () => {
    const e: Partial<typeof EMPTY_FORM> = {};
    if (!form.name.trim()) e.name = 'Shop name is required';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!form.city.trim()) e.city = 'City is required';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Invalid email address';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const slug = form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      const newShop = await createShopRecord({
        owner_id: 'admin',
        name: form.name.trim(),
        slug,
        description: form.description.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        lat: parseFloat(form.lat) || 0,
        lng: parseFloat(form.lng) || 0,
        phone: form.phone.trim(),
        email: form.email.trim(),
        status: 'pending',
        operating_hours: defaultHours(),
        is_active: true,
      });

      setShops(prev => [newShop, ...prev]);
      addShop(newShop);
      setForm(EMPTY_FORM);
      setErrors({});
      setShowModal(false);
      setSuccessMsg(`"${newShop.name}" added successfully!`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrors({ name: err instanceof Error ? err.message : 'Failed to create shop.' });
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="animate-fadeIn">

      {/* ── Page header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Barber Shops</h1>
          <p className="page-subtitle">Approve new onboardings, view active listings & manage shop compliance</p>
        </div>
        <button
          id="add-shop-btn"
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <Plus size={18} />
          Add Shop
        </button>
      </div>

      {/* ── Success toast ── */}
      {successMsg && (
        <div
          style={{
            background: 'var(--success, #22c55e)',
            color: '#fff',
            padding: '12px 20px',
            borderRadius: 'var(--radius)',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 600,
            fontSize: 'var(--text-sm)',
            boxShadow: '0 4px 16px rgba(34,197,94,0.3)',
          }}
        >
          <CheckCircle2 size={18} />
          {successMsg}
        </div>
      )}

      {/* ── Search + filter bar ── */}
      <div className="flex justify-between items-center gap-4 mb-6 flex-wrap">
        <div className="input-with-icon" style={{ flex: 1, minWidth: 260 }}>
          <Search size={18} className="input-icon" />
          <input
            type="text"
            className="input"
            placeholder="Search by shop name, city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {(['all', 'approved', 'pending'] as const).map(tab => (
            <button
              key={tab}
              className={`tab ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ── */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Shop</th>
              <th>City</th>
              <th>Owner / Contact</th>
              <th>Rating</th>
              <th>Active Barbers</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                  No shops found.
                </td>
              </tr>
            )}
            {filtered.map(s => (
              <tr key={s.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="avatar avatar-sm">{getInitials(s.name)}</div>
                    <div>
                      <strong style={{ fontSize: 'var(--text-sm)' }}>{s.name}</strong>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{s.address}</div>
                    </div>
                  </div>
                </td>
                <td>{s.city}</td>
                <td style={{ fontSize: 'var(--text-xs)' }}>{s.phone}</td>
                <td>
                  <div className="flex items-center gap-1">
                    <Star size={12} className="star star-filled" />
                    <span style={{ fontWeight: 600 }}>{s.rating || '—'}</span>
                  </div>
                </td>
                <td>
                  <span className="badge badge-info">{s.active_barbers} barbers</span>
                </td>
                <td>
                  <span
                    className={`badge ${
                      s.status === 'approved'
                        ? 'badge-success'
                        : s.status === 'pending'
                        ? 'badge-warning'
                        : 'badge-danger'
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    {s.status !== 'approved' && (
                      <button className="btn btn-sm btn-success" onClick={() => handleApprove(s.id)}>
                        Approve
                      </button>
                    )}
                    {s.status === 'approved' && (
                      <button
                        className="btn btn-sm btn-ghost"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => handleSuspend(s.id)}
                      >
                        Suspend
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          ADD SHOP MODAL
      ══════════════════════════════════════════════════════════════════ */}
      {showModal && (
        <div
          id="add-shop-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={e => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg, 16px)',
              width: '100%',
              maxWidth: 620,
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 24px 80px rgba(0,0,0,0.4)',
            }}
          >
            {/* Modal header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '24px 28px 0',
                marginBottom: 24,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <div
                    style={{
                      background: 'var(--primary)',
                      borderRadius: 8,
                      padding: '6px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <Store size={18} color="#fff" />
                  </div>
                  <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, margin: 0 }}>
                    Add New Shop
                  </h2>
                </div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', margin: 0 }}>
                  Shop will be added with <strong>Pending</strong> status — approve it after review.
                </p>
              </div>
              <button
                className="btn btn-ghost btn-sm"
                onClick={closeModal}
                style={{ padding: '6px', borderRadius: '50%' }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ padding: '0 28px 28px' }} noValidate>

              {/* Shop Name */}
              <div className="form-group">
                <label className="label">
                  <Store size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                  Shop Name <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  id="shop-name"
                  type="text"
                  className={`input ${errors.name ? 'input-error' : ''}`}
                  placeholder="e.g. Royal Cuts Salon"
                  {...field('name')}
                />
                {errors.name && (
                  <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>
                    {errors.name}
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="label">Description</label>
                <textarea
                  id="shop-description"
                  className="input"
                  placeholder="Brief description of the shop..."
                  rows={2}
                  style={{ resize: 'vertical' }}
                  {...field('description')}
                />
              </div>

              {/* Address + City */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="label">
                    <MapPin size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    Address <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    id="shop-address"
                    type="text"
                    className={`input ${errors.address ? 'input-error' : ''}`}
                    placeholder="Street / Area"
                    {...field('address')}
                  />
                  {errors.address && (
                    <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>
                      {errors.address}
                    </span>
                  )}
                </div>
                <div className="form-group">
                  <label className="label">
                    City <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    id="shop-city"
                    type="text"
                    className={`input ${errors.city ? 'input-error' : ''}`}
                    placeholder="e.g. Indore"
                    {...field('city')}
                  />
                  {errors.city && (
                    <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>
                      {errors.city}
                    </span>
                  )}
                </div>
              </div>

              {/* Phone + Email */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="label">
                    <Phone size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    Phone <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <input
                    id="shop-phone"
                    type="tel"
                    className={`input ${errors.phone ? 'input-error' : ''}`}
                    placeholder="+91 98765 43210"
                    {...field('phone')}
                  />
                  {errors.phone && (
                    <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>
                      {errors.phone}
                    </span>
                  )}
                </div>
                <div className="form-group">
                  <label className="label">
                    <Mail size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    Email
                  </label>
                  <input
                    id="shop-email"
                    type="email"
                    className={`input ${errors.email ? 'input-error' : ''}`}
                    placeholder="shop@email.com"
                    {...field('email')}
                  />
                  {errors.email && (
                    <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              {/* Lat + Lng (optional) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="label">Latitude <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                  <input
                    id="shop-lat"
                    type="number"
                    step="any"
                    className="input"
                    placeholder="e.g. 22.7196"
                    {...field('lat')}
                  />
                </div>
                <div className="form-group">
                  <label className="label">Longitude <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                  <input
                    id="shop-lng"
                    type="number"
                    step="any"
                    className="input"
                    placeholder="e.g. 75.8577"
                    {...field('lng')}
                  />
                </div>
              </div>

              {/* Info note */}
              <div
                style={{
                  background: 'rgba(var(--primary-rgb, 99,102,241),0.08)',
                  border: '1px solid rgba(var(--primary-rgb, 99,102,241),0.2)',
                  borderRadius: 'var(--radius)',
                  padding: '10px 14px',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  marginBottom: 20,
                  lineHeight: 1.6,
                }}
              >
                💡 The shop will be created with default operating hours (9 AM – 9 PM, all 7 days).
                The shop owner can update hours, add barbers & services after approval.
              </div>

              {/* Footer actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  id="submit-add-shop"
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ minWidth: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                >
                  {submitting ? (
                    <>
                      <span
                        style={{
                          width: 16,
                          height: 16,
                          border: '2px solid rgba(255,255,255,0.3)',
                          borderTopColor: '#fff',
                          borderRadius: '50%',
                          display: 'inline-block',
                          animation: 'spin 0.7s linear infinite',
                        }}
                      />
                      Adding…
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      Add Shop
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Spin keyframes (injected inline so no extra CSS file needed) */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
