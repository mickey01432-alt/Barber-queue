'use client';

import { useState } from 'react';
import { Settings, Save, Shield, MessageSquareShare, Bell, Database } from 'lucide-react';

export default function AdminSettingsPage() {
  const [appName, setAppName] = useState('Mera Number');
  const [commissionRate, setCommissionRate] = useState('5');
  const [bufferTime, setBufferTime] = useState('5');
  const [waApiKey, setWaApiKey] = useState('sk_live_wati_9874928174');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="animate-fadeIn" style={{ maxWidth: 800 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Configuration</h1>
          <p className="page-subtitle">Global settings, ETA engine calibration & notification gateways</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="card card-solid" style={{ padding: 'var(--space-6)' }}>
        <h3 style={{ marginBottom: 'var(--space-4)' }}>General Settings</h3>

        <div className="input-group mb-4">
          <label className="input-label">Platform Brand Name</label>
          <input className="input" value={appName} onChange={e => setAppName(e.target.value)} required />
        </div>

        <div className="grid grid-2 mb-4">
          <div className="input-group">
            <label className="input-label">Default Commission Rate (%)</label>
            <input className="input" type="number" value={commissionRate} onChange={e => setCommissionRate(e.target.value)} required />
          </div>
          <div className="input-group">
            <label className="input-label">ETA Buffer Time (Minutes)</label>
            <input className="input" type="number" value={bufferTime} onChange={e => setBufferTime(e.target.value)} required />
          </div>
        </div>

        <hr className="divider" />
        <h3 style={{ marginBottom: 'var(--space-4)' }}>WhatsApp Gateway Configuration</h3>

        <div className="input-group mb-6">
          <label className="input-label">WhatsApp Cloud API Key / Token</label>
          <input className="input" type="password" value={waApiKey} onChange={e => setWaApiKey(e.target.value)} />
          <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: 4 }}>
            Used for automated turn alerts, queue reminders, and token notifications.
          </p>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
          <Save size={18} />
          {saved ? 'Platform Config Saved ✓' : 'Save System Configuration'}
        </button>
      </form>
    </div>
  );
}
