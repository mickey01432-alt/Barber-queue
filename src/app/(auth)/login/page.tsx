'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Scissors, Mail, Lock, Eye, EyeOff, Phone, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { setAuthSession, AuthSession } from '@/lib/auth';
import { UserRole } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('9876543210');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeRoleName, setActiveRoleName] = useState<string | null>(null);

  const performLogin = (session: AuthSession, targetUrl: string) => {
    setLoading(true);
    setAuthSession(session);

    setTimeout(() => {
      window.location.href = targetUrl;
    }, 400);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Determine role based on input
    let role: UserRole = 'customer';
    let target = '/customer/home';
    let name = 'Aarav Singh';

    if (phone === '9999999999' || email === 'admin@meranumber.com') {
      role = 'super_admin';
      target = '/admin/dashboard';
      name = 'Super Admin';
    } else if (phone === '8888888888' || email === 'shop@meranumber.com') {
      role = 'shop_owner';
      target = '/shop/dashboard';
      name = 'Royal Cuts Owner';
    } else if (phone === '7777777777' || email === 'barber@meranumber.com') {
      role = 'barber';
      target = '/barber/today';
      name = 'Rajesh Kumar';
    }

    performLogin(
      {
        role,
        name,
        phone: phone || '+91 98765 43210',
        email: email || 'user@meranumber.com',
      },
      target
    );
  };

  const handleQuickDemoLogin = (role: UserRole, name: string, phoneNum: string, target: string) => {
    setActiveRoleName(name);
    performLogin(
      {
        role,
        name,
        phone: phoneNum,
      },
      target
    );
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

        {/* 1-Click Fast Demo Login Buttons */}
        <div className="demo-box card card-solid mb-6" style={{ padding: 'var(--space-4)', border: '1px solid rgba(108, 92, 231, 0.3)' }}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={16} color="var(--primary-light)" />
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--primary-light)' }}>
              1-Click Demo Login
            </span>
          </div>
          <div className="demo-buttons-grid">
            <button
              type="button"
              className="btn btn-outline btn-sm demo-role-btn"
              onClick={() => handleQuickDemoLogin('customer', 'Aarav Singh', '+91 99887 76655', '/customer/home')}
              disabled={loading}
            >
              👤 Customer
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm demo-role-btn"
              onClick={() => handleQuickDemoLogin('shop_owner', 'Royal Cuts Owner', '+91 88888 88888', '/shop/dashboard')}
              disabled={loading}
            >
              🏪 Shop Owner
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm demo-role-btn"
              onClick={() => handleQuickDemoLogin('barber', 'Rajesh Kumar', '+91 77777 77777', '/barber/today')}
              disabled={loading}
            >
              ✂️ Barber
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm demo-role-btn"
              onClick={() => handleQuickDemoLogin('super_admin', 'Super Admin', '+91 99999 99999', '/admin/dashboard')}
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

        {/* Method Toggle */}
        <div className="auth-toggle">
          <button
            type="button"
            className={`auth-toggle-btn ${loginMethod === 'phone' ? 'active' : ''}`}
            onClick={() => setLoginMethod('phone')}
          >
            <Phone size={14} />
            Phone
          </button>
          <button
            type="button"
            className={`auth-toggle-btn ${loginMethod === 'email' ? 'active' : ''}`}
            onClick={() => setLoginMethod('email')}
          >
            <Mail size={14} />
            Email
          </button>
        </div>

        <form onSubmit={handleFormSubmit}>
          {loginMethod === 'phone' ? (
            <div className="input-group mb-4">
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
          ) : (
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
                />
              </div>
            </div>
          )}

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
                style={{ paddingRight: 'var(--space-10)' }}
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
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
          background: rgba(108, 92, 231, 0.15);
          top: -200px;
          right: -100px;
        }

        .orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(0, 206, 201, 0.1);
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

        .auth-toggle {
          display: flex;
          gap: var(--space-2);
          background: var(--bg-surface);
          border-radius: var(--radius-md);
          padding: var(--space-1);
          margin-bottom: var(--space-4);
        }

        .auth-toggle-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-4);
          background: transparent;
          border: none;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          font-family: var(--font-sans);
          font-size: var(--text-xs);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .auth-toggle-btn.active {
          background: var(--primary);
          color: white;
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
