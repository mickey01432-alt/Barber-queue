'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, LogOut, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCurrentUser } from '@/lib/use-current-user';
import { signOutUser } from '@/lib/auth';
import { updateUserProfileRecord } from '@/lib/data-service';
import { getInitials } from '@/lib/utils';

export default function CustomerProfilePage() {
  const router = useRouter();
  const currentUser = useCurrentUser();

  const [nameEdit, setNameEdit] = useState<string | null>(null);
  const [phoneEdit, setPhoneEdit] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fullName = nameEdit ?? currentUser.name ?? '';
  const phone = phoneEdit ?? currentUser.phone ?? '';
  const email = currentUser.email ?? '';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (currentUser.id) {
        await updateUserProfileRecord(currentUser.id, {
          full_name: fullName,
          phone,
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    router.push('/login');
    router.refresh();
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--space-6)' }}>
      <h1 className="page-title" style={{ marginBottom: 'var(--space-8)' }}>My Profile</h1>

      <div className="card" style={{ padding: 'var(--space-8)', textAlign: 'center', marginBottom: 'var(--space-6)' }}>
        <div className="avatar avatar-2xl" style={{ margin: '0 auto var(--space-4)', fontSize: 'var(--text-3xl)' }}>
          {getInitials(fullName || 'U')}
        </div>
        <h2 style={{ marginBottom: 'var(--space-1)' }}>{fullName || 'Customer'}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
          {email || 'Mera Number Member'}
        </p>
      </div>

      <form onSubmit={handleSave} className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
        <h4 style={{ marginBottom: 'var(--space-4)' }}>Personal Information</h4>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 'var(--space-3)', marginBottom: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)', color: 'var(--danger)', fontSize: 'var(--text-sm)' }}>
            <AlertCircle size={15} /> {error}
          </div>
        )}
        {saved && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 'var(--space-3)', marginBottom: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--success)', background: 'rgba(93,140,102,0.12)', color: 'var(--success)', fontSize: 'var(--text-sm)' }}>
            <CheckCircle2 size={15} /> Profile updated!
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <div className="input-with-icon">
              <User size={18} className="input-icon" />
              <input
                className="input"
                value={fullName}
                onChange={e => setNameEdit(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Phone Number</label>
            <div className="input-with-icon">
              <Phone size={18} className="input-icon" />
              <input
                className="input"
                value={phone}
                onChange={e => setPhoneEdit(e.target.value)}
              />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input className="input" value={email} disabled style={{ opacity: 0.7 }} />
            </div>
          </div>
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          style={{ marginTop: 'var(--space-6)', width: '100%' }}
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>

      <button onClick={handleSignOut} className="btn btn-outline btn-lg" style={{ width: '100%' }}>
        <LogOut size={18} /> Sign Out
      </button>
    </div>
  );
}
