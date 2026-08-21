'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Scissors, Mail, Lock, Phone, User, ArrowRight, Store } from 'lucide-react';
import { UserRole } from '@/types';
import { setAuthSession } from '@/lib/auth';

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = (searchParams.get('role') as UserRole) || 'customer';

  const [role, setRole] = useState<UserRole>(defaultRole);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const roles = [
    { value: 'customer' as UserRole, label: 'Customer', icon: '👤', description: 'Book haircuts & join queues' },
    { value: 'shop_owner' as UserRole, label: 'Shop Owner', icon: '🏪', description: 'Manage your barber shop' },
    { value: 'barber' as UserRole, label: 'Barber', icon: '✂️', description: 'Manage your queue & services' },
  ];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setAuthSession({
      role,
      name: fullName || 'New User',
      phone: phone || '+91 98765 43210',
      email,
    });

    setTimeout(() => {
      let target = '/customer/home';
      if (role === 'shop_owner') target = '/shop/dashboard';
      else if (role === 'barber') target = '/barber/today';
      window.location.href = target;
    }, 400);
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
      </div>

      <div className="auth-card card animate-scaleIn">
        <div className="auth-header">
          <Link href="/" className="header-logo" style={{ justifyContent: 'center' }}>
            <div className="header-logo-icon">
              <Scissors size={20} />
            </div>
            <span>Mera <span className="text-gradient">Number</span></span>
          </Link>
          <h2 style={{ fontSize: 'var(--text-2xl)', marginTop: 'var(--space-4)' }}>Create Account</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            Join Mera Number and start your journey
          </p>
        </div>

        {/* Role Selection */}
        <div className="role-grid">
          {roles.map(r => (
            <button
              key={r.value}
              className={`role-option ${role === r.value ? 'active' : ''}`}
              onClick={() => setRole(r.value)}
              type="button"
            >
              <span className="role-icon">{r.icon}</span>
              <span className="role-label">{r.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleRegister}>
          <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
            <label className="input-label">Full Name</label>
            <div className="input-with-icon">
              <User size={18} className="input-icon" />
              <input
                type="text"
                className="input"
                placeholder="Enter your full name"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
            <label className="input-label">Phone Number</label>
            <div className="input-with-icon">
              <Phone size={18} className="input-icon" />
              <input
                type="tel"
                className="input"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
            <label className="input-label">Email (Optional)</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                className="input"
                placeholder="you@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: 'var(--space-6)' }}>
            <label className="input-label">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                className="input"
                placeholder="Create a password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? (
              <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></span>
            ) : (
              <>
                Create Account
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>

      <style jsx>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-4);
          position: relative;
          overflow: hidden;
        }

        .auth-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
        }

        .orb-1 {
          width: 500px;
          height: 500px;
          background: rgba(108, 92, 231, 0.15);
          top: -200px;
          left: -100px;
        }

        .orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(0, 206, 201, 0.1);
          bottom: -150px;
          right: -100px;
        }

        .auth-card {
          width: 100%;
          max-width: 480px;
          padding: var(--space-8);
          position: relative;
          z-index: 1;
        }

        .auth-header {
          text-align: center;
          margin-bottom: var(--space-6);
        }

        .role-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-2);
          margin-bottom: var(--space-6);
        }

        .role-option {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-3) var(--space-2);
          background: var(--bg-surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
          font-family: var(--font-sans);
        }

        .role-option:hover {
          border-color: var(--primary);
        }

        .role-option.active {
          border-color: var(--primary);
          background: rgba(108, 92, 231, 0.1);
          box-shadow: 0 0 0 1px var(--primary);
        }

        .role-icon {
          font-size: var(--text-xl);
        }

        .role-label {
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--text-secondary);
        }

        .auth-footer {
          text-align: center;
          margin-top: var(--space-6);
          padding-top: var(--space-6);
          border-top: 1px solid var(--border-light);
        }
      `}</style>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="auth-page">
        <div className="spinner spinner-lg"></div>
      </div>
    }>
      <RegisterContent />
    </Suspense>
  );
}
