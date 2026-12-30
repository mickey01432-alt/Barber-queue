'use client';

import { useState, useEffect } from 'react';
import { Save, Download, Printer } from 'lucide-react';
import QRCode from 'qrcode';
import { mockShops } from '@/lib/mock-data';
import { updateShopRecord } from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { getPublicAppUrl, isSupabaseConfigured } from '@/lib/supabase/config';

export default function ShopSettingsPage() {
  const currentUser = useCurrentUser();
  const baseShop = currentUser.shop ?? (isSupabaseConfigured() ? null : mockShops[0]);

  const [nameEdit, setNameEdit] = useState<string | null>(null);
  const [addressEdit, setAddressEdit] = useState<string | null>(null);
  const [phoneEdit, setPhoneEdit] = useState<string | null>(null);
  const [descEdit, setDescEdit] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [qrState, setQrState] = useState<{ url: string; dataUrl: string }>({ url: '', dataUrl: '' });

  const name = nameEdit ?? baseShop?.name ?? '';
  const address = addressEdit ?? baseShop?.address ?? '';
  const phone = phoneEdit ?? baseShop?.phone ?? '';
  const desc = descEdit ?? baseShop?.description ?? '';
  const slug = baseShop?.slug ?? 'royal-cuts-salon';

  useEffect(() => {
    let active = true;
    const baseUrl = getPublicAppUrl();
    const url = `${baseUrl}/q/${slug}`;

    QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      color: {
        dark: '#2D0000',
        light: '#EEEAD7',
      },
    })
      .then(dataUrl => {
        if (active) setQrState({ url, dataUrl });
      })
      .catch(err => console.error('QR generation failed', err));

    return () => {
      active = false;
    };
  }, [slug]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaving(true);
    try {
      if (currentUser.shop?.id && isSupabaseConfigured()) {
        await updateShopRecord(currentUser.shop.id, {
          name: name.trim(),
          address: address.trim(),
          phone: phone.trim(),
          description: desc.trim(),
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadQR = () => {
    if (!qrState.dataUrl) return;
    const link = document.createElement('a');
    link.href = qrState.dataUrl;
    link.download = `${slug}-mera-number-qr.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="animate-fadeIn" style={{ maxWidth: 900 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Shop Settings &amp; QR Code</h1>
          <p className="page-subtitle">Manage shop profile, operating hours, and printable store QR code</p>
        </div>
      </div>

      <div className="grid grid-2 gap-6">
        <form onSubmit={handleSave} className="card card-solid" style={{ padding: 'var(--space-6)' }}>
          <h3 style={{ marginBottom: 'var(--space-4)' }}>Shop Information</h3>

          {saveError && (
            <div style={{ color: 'var(--danger)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-3)' }}>
              {saveError}
            </div>
          )}

          <div className="input-group mb-4">
            <label className="input-label">Shop Name</label>
            <input className="input" value={name} onChange={e => setNameEdit(e.target.value)} required />
          </div>

          <div className="input-group mb-4">
            <label className="input-label">Address &amp; City</label>
            <input className="input" value={address} onChange={e => setAddressEdit(e.target.value)} required />
          </div>

          <div className="input-group mb-4">
            <label className="input-label">Shop Phone Number</label>
            <input className="input" value={phone} onChange={e => setPhoneEdit(e.target.value)} required />
          </div>

          <div className="input-group mb-6">
            <label className="input-label">Shop Description</label>
            <textarea className="input" value={desc} onChange={e => setDescEdit(e.target.value)} rows={3} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving…' : saved ? 'Saved Successfully!' : 'Save Changes'}
          </button>
        </form>

        <div className="card text-center" style={{ padding: 'var(--space-6)' }}>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>Storefront QR Code</h3>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-4)' }}>
            Print and place this QR code at your shop counter. Customers scan to join the live queue without installing any app!
          </p>

          <div
            style={{
              background: '#EEEAD7',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-4)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto var(--space-4)',
              minWidth: 212,
              minHeight: 212,
            }}
          >
            {qrState.dataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrState.dataUrl}
                alt={`QR code for ${name || slug}`}
                width={196}
                height={196}
                style={{ borderRadius: 'var(--radius-md)', display: 'block' }}
              />
            ) : (
              <div className="spinner"></div>
            )}
          </div>

          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-4)', wordBreak: 'break-all' }}>
            URL: <code>{qrState.url || `${getPublicAppUrl()}/q/${slug}`}</code>
          </div>

          <div className="flex gap-2 justify-center flex-wrap">
            <button type="button" className="btn btn-outline btn-sm" onClick={handleDownloadQR} disabled={!qrState.dataUrl}>
              <Download size={14} /> Download PNG
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
              <Printer size={14} /> Print Standee
            </button>
            <a href={`/q/${slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
              Open Booking Page
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
