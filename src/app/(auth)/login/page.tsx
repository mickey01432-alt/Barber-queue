'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Scissors, Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { setAuthSession, getRoleHomePath } from '@/lib/auth';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { UserRole } from '@/types';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');

  const supabaseEnabled = isSupabaseConfigured();
  const showDevPreview = !supabaseEnabled && process.env.NODE_ENV !== 'production';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (supabaseEnabled) {
      try {
        const supabase = createClient();
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError || !data.user) {
          setError(signInError?.message || 'Invalid email or password.');
          setLoading(false);
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        const role = (profile?.role as UserRole) || 'customer';
        const target = nextPath && nextPath.startsWith('/') ? nextPath : getRoleHomePath(role);
        router.push(target);
        router.refresh();
      } catch {
        setError('Unable to sign in right now. Please try again.');
        setLoading(false);
      }
      return;
    }

    if (showDevPreview) {
      setAuthSession({
        role: 'customer',
        name: email.split('@')[0] || 'Preview User',
        phone: '',
        email,
      });
      router.push(nextPath && nextPath.startsWith('/') ? nextPath : '/customer/home');
      router.refresh();
      return;
    }

    setError('Authentication service is not configured. Please contact support.');
    setLoading(false);
  };

  const handleQuickDemoLogin = (role: UserRole, name: string, phoneNum: string) => {
    if (!showDevPreview) return;
    setLoading(true);
    setAuthSession({ role, name, phone: phoneNum });
    router.push(getRoleHomePath(role));
    router.refresh();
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
          <h2 style={{ fontSize: 'var(--text-2xl)', marginTop: 'var(--space-4)' }}>Welcome Back</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            Sign in to access your portal
          </p>
        </div>

        {/* Local dev preview shortcuts — automatically hidden when Supabase is connected or in production */}
        {showDevPreview && (
          <>
            <div className="demo-box card card-solid mb-6" style={{ padding: 'var(--space-4)', border: '1px solid rgba(109, 8, 8, 0.45)' }}>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={16} color="var(--primary-light)" />
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-beige)' }}>
                  Local Dev Preview (Supabase Not Connected)
                </span>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
                These buttons are disabled automatically once real Supabase keys are added to <code>.env.local</code>.
              </p>
              <div className="demo-buttons-grid">
                <button
                  type="button"
                  className="btn btn-outline btn-sm demo-role-btn"
                  onClick={() => handleQuickDemoLogin('customer', 'Aarav Singh', '+91 99887 76655')}
                  disabled={loading}
                >
                  👤 Customer
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm demo-role-btn"
                  onClick={() => handleQuickDemoLogin('shop_owner', 'Royal Cuts Owner', '+91 88888 88888')}
                  disabled={loading}
                >
                  🏪 Shop Owner
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm demo-role-btn"
                  onClick={() => handleQuickDemoLogin('barber', 'Rajesh Kumar', '+91 77777 77777')}
                  disabled={loading}
                >
                  ✂️ Barber
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm demo-role-btn"
                  onClick={() => handleQuickDemoLogin('super_admin', 'Super Admin', '+91 99999 99999')}
                  disabled={loading}
                >
                  ⚡ Super Admin
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 my-4">
              <div className="divider" style={{ flex: 1, margin: 0 }}></div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>or sign in manually</span>
              <div className="divider" style={{ flex: 1, margin: 0 }}></div>
            </div>
          </>
        )}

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

        <form onSubmit={handleFormSubmit}>
          <div className="input-group mb-4">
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

          <div className="input-group mb-6">
            <label className="input-label">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={{ paddingRight: 'var(--space-10)' }}
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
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
                Sign In
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>
              Sign Up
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
          right: -100px;
        }
        .orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(117, 125, 111, 0.25);
          bottom: -150px;
          left: -100px;
        }
        .auth-card {
          width: 100%;
          max-width: 460px;
          padding: var(--space-8);
          position: relative;
          z-index: 1;
        }
        .auth-header {
          text-align: center;
          margin-bottom: var(--space-6);
        }
        .demo-buttons-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-2);
        }
        .demo-role-btn {
          font-size: var(--text-xs);
          padding: var(--space-2);
          justify-content: center;
        }
        .auth-eye-btn {
          position: absolute;
          right: var(--space-3);
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: var(--space-1);
        }
        .auth-footer {
          text-align: center;
          margin-top: var(--space-6);
          padding-top: var(--space-4);
          border-top: 1px solid var(--border-light);
        }
      `}</style>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner spinner-lg"></div>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
