'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Scissors, Mail, Lock, Phone, User, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { UserRole } from '@/types';
import { setAuthSession, getRoleHomePath } from '@/lib/auth';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

type RegisterableRole = 'customer' | 'shop_owner' | 'barber';

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requested = searchParams.get('role');
  const defaultRole: RegisterableRole =
    requested === 'shop_owner' || requested === 'barber' ? requested : 'customer';

  const supabaseEnabled = isSupabaseConfigured();

  const [role, setRole] = useState<RegisterableRole>(defaultRole);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null);

  const roles: { value: RegisterableRole; label: string; icon: string }[] = [
    { value: 'customer', label: 'Customer', icon: '👤' },
    { value: 'shop_owner', label: 'Shop Owner', icon: '🏪' },
    { value: 'barber', label: 'Barber', icon: '✂️' },
  ];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmationMsg(null);
    setLoading(true);

    if (supabaseEnabled) {
      try {
        const supabase = createClient();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              role,
            },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          setLoading(false);
          return;
        }

        if (data.session) {
          router.push(getRoleHomePath(role as UserRole));
          router.refresh();
          return;
        }

        // Email confirmation is enabled in Supabase Auth
        setConfirmationMsg(
          'Account created! Please check your email inbox to confirm your account before signing in.'
        );
        setLoading(false);
      } catch {
        setError('Unable to create account right now. Please try again.');
        setLoading(false);
      }
      return;
    }

    if (process.env.NODE_ENV !== 'production') {
      setAuthSession({
        role,
        name: fullName.trim() || 'New User',
        phone: phone.trim(),
        email: email.trim(),
      });
      router.push(getRoleHomePath(role));
      router.refresh();
      return;
    }

    setError('Registration service is not configured. Please contact support.');
    setLoading(false);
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

        {/* Role Selection (never allows self-registering as super_admin) */}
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

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              padding: 'var(--space-3)',
              marginBottom: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 118, 117, 0.12)',
              border: '1px solid var(--danger)',
              color: 'var(--danger)',
              fontSize: 'var(--text-sm)',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {confirmationMsg && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              padding: 'var(--space-3)',
              marginBottom: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(93, 140, 102, 0.15)',
              border: '1px solid var(--success)',
              color: 'var(--success)',
              fontSize: 'var(--text-sm)',
            }}
          >
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{confirmationMsg}</span>
          </div>
        )}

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
            <label className="input-label">Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                className="input"
                placeholder="you@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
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
                placeholder="Create a password (min 6 characters)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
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
          background: rgba(109, 8, 8, 0.35);
          top: -200px;
          left: -100px;
        }
        .orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(117, 125, 111, 0.25);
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
          border-color: var(--primary-light);
          background: rgba(109, 8, 8, 0.22);
          box-shadow: 0 0 0 1px var(--primary-light);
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
    <Suspense
      fallback={
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner spinner-lg"></div>
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
