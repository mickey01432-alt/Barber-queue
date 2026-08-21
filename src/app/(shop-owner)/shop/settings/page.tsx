'use client';

import { useState } from 'react';
import { Store, QrCode, Phone, MapPin, Clock, Save, Download, Printer } from 'lucide-react';
import { mockShops } from '@/lib/mock-data';

export default function ShopSettingsPage() {
  const shop = mockShops[0];
  const [name, setName] = useState(shop.name);
  const [address, setAddress] = useState(shop.address);
  const [phone, setPhone] = useState(shop.phone);
  const [desc, setDesc] = useState(shop.description);
  const [saved, setSaved] = useState(false);

  const qrUrl = `https://meranumber.app/q/${shop.slug}`;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="animate-fadeIn" style={{ maxWidth: 900 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Shop Settings & QR Code</h1>
          <p className="page-subtitle">Manage shop profile, operating hours, and printable store QR code</p>
        </div>
      </div>

      <div className="grid grid-2 gap-6">
        {/* Left Column: Form */}
        <form onSubmit={handleSave} className="card card-solid" style={{ padding: 'var(--space-6)' }}>
          <h3 style={{ marginBottom: 'var(--space-4)' }}>Shop Information</h3>

          <div className="input-group mb-4">
            <label className="input-label">Shop Name</label>
            <input className="input" value={name} onChange={e => setName(e.target.value)} required />
          </div>

          <div className="input-group mb-4">
            <label className="input-label">Address & City</label>
            <input className="input" value={address} onChange={e => setAddress(e.target.value)} required />
          </div>

          <div className="input-group mb-4">
            <label className="input-label">Shop Phone Number</label>
            <input className="input" value={phone} onChange={e => setPhone(e.target.value)} required />
          </div>

          <div className="input-group mb-6">
            <label className="input-label">Shop Description</label>
            <textarea className="input" value={desc} onChange={e => setDesc(e.target.value)} rows={3} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <Save size={16} />
            {saved ? 'Saved Successfully! ✓' : 'Save Changes'}
          </button>
        </form>

        {/* Right Column: QR Code Print Card */}
        <div className="card text-center" style={{ padding: 'var(--space-6)' }}>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>Storefront QR Code</h3>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>
            Print and place this QR code at your shop counter. Customers scan to join the live queue without installing any app!
          </p>

          {/* SVG QR Visual */}
          <div style={{
            background: 'white',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-6)',
            display: 'inline-block',
            margin: '0 auto var(--space-4)'
          }}>
            <svg width="180" height="180" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="200" height="200" fill="white" />
              {/* Corner Blocks */}
              <rect x="20" y="20" width="50" height="50" fill="#0A0A1A" rx="8" />
              <rect x="30" y="30" width="30" height="30" fill="white" rx="4" />
              <rect x="38" y="38" width="14" height="14" fill="#6C5CE7" rx="2" />

              <rect x="130" y="20" width="50" height="50" fill="#0A0A1A" rx="8" />
              <rect x="140" y="30" width="30" height="30" fill="white" rx="4" />
              <rect x="148" y="38" width="14" height="14" fill="#6C5CE7" rx="2" />

              <rect x="20" y="130" width="50" height="50" fill="#0A0A1A" rx="8" />
              <rect x="30" y="140" width="30" height="30" fill="white" rx="4" />
              <rect x="38" y="148" width="14" height="14" fill="#6C5CE7" rx="2" />

              {/* Data Grid Simulation */}
              <rect x="85" y="25" width="12" height="12" fill="#0A0A1A" rx="2" />
              <rect x="105" y="35" width="12" height="12" fill="#0A0A1A" rx="2" />
              <rect x="85" y="55" width="12" height="12" fill="#6C5CE7" rx="2" />
              <rect x="35" y="85" width="12" height="12" fill="#0A0A1A" rx="2" />
              <rect x="60" y="95" width="12" height="12" fill="#0A0A1A" rx="2" />
              <rect x="85" y="85" width="30" height="30" fill="#0A0A1A" rx="4" />
              <rect x="92" y="92" width="16" height="16" fill="#00CEC9" rx="2" />
              <rect x="135" y="85" width="12" height="12" fill="#0A0A1A" rx="2" />
              <rect x="155" y="105" width="12" height="12" fill="#0A0A1A" rx="2" />
              <rect x="85" y="135" width="12" height="12" fill="#0A0A1A" rx="2" />
              <rect x="105" y="155" width="12" height="12" fill="#6C5CE7" rx="2" />
              <rect x="135" y="140" width="45" height="45" fill="#0A0A1A" rx="4" />
              <rect x="145" y="150" width="25" height="25" fill="white" rx="2" />
              <rect x="152" y="157" width="11" height="11" fill="#6C5CE7" rx="1" />
            </svg>
          </div>

          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>
            URL: <code>{qrUrl}</code>
          </div>

          <div className="flex gap-2 justify-center">
            <button className="btn btn-outline btn-sm" onClick={() => window.print()}>
              <Printer size={14} /> Print Counter Standee
            </button>
            <a href={`/q/${shop.slug}`} target="_blank" className="btn btn-secondary btn-sm">
              Open Booking Page
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
