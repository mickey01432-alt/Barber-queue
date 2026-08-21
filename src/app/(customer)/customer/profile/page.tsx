'use client';

import { User, Mail, Phone, MapPin, Camera, LogOut, Star, Calendar, Scissors } from 'lucide-react';
import { mockCurrentUser, mockServiceHistory } from '@/lib/mock-data';
import Link from 'next/link';

export default function CustomerProfilePage() {
  const user = mockCurrentUser;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 'var(--space-6)' }}>
      <h1 className="page-title" style={{ marginBottom: 'var(--space-8)' }}>My Profile</h1>

      {/* Avatar + Name */}
      <div className="card" style={{ padding: 'var(--space-8)', textAlign: 'center', marginBottom: 'var(--space-6)' }}>
        <div className="avatar avatar-2xl" style={{ margin: '0 auto var(--space-4)', fontSize: 'var(--text-3xl)' }}>
          {user.full_name.split(' ').map(n => n[0]).join('')}
        </div>
        <h2 style={{ marginBottom: 'var(--space-1)' }}>{user.full_name}</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Customer since {new Date(user.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>

        <div className="flex justify-center gap-8 mt-6">
          <div><div style={{ fontWeight: 700, fontSize: 'var(--text-xl)' }}>{mockServiceHistory.length}</div><div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Visits</div></div>
          <div><div style={{ fontWeight: 700, fontSize: 'var(--text-xl)' }}>4.8</div><div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Avg Rating</div></div>
          <div><div style={{ fontWeight: 700, fontSize: 'var(--text-xl)' }}>₹350</div><div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Total Spent</div></div>
        </div>
      </div>

      {/* Info */}
      <div className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
        <h4 style={{ marginBottom: 'var(--space-4)' }}>Personal Information</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <div className="input-with-icon">
              <User size={18} className="input-icon" />
              <input className="input" defaultValue={user.full_name} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Phone Number</label>
            <div className="input-with-icon">
              <Phone size={18} className="input-icon" />
              <input className="input" defaultValue={user.phone} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input className="input" defaultValue={user.email} />
            </div>
          </div>
        </div>
        <button className="btn btn-primary" style={{ marginTop: 'var(--space-6)', width: '100%' }}>Save Changes</button>
      </div>

      <button
        onClick={() => {
          if (typeof window !== 'undefined') {
            document.cookie = 'meranumber_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
            localStorage.removeItem('meranumber_session');
            window.location.href = '/login';
          }
        }}
        className="btn btn-outline btn-lg"
        style={{ width: '100%' }}
      >
        <LogOut size={18} /> Sign Out
      </button>
    </div>
  );
}
