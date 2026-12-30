'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Scissors, Mail, Lock, Phone, User, ArrowRight,
  AlertCircle, CheckCircle2, Store, MapPin, Building2, Award
} from 'lucide-react';
import { UserRole, ShopWithDistance } from '@/types';
import { setAuthSession, getRoleHomePath } from '@/lib/auth';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { fetchApprovedShops } from '@/lib/data-service';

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

  // Shop Owner specific fields
  const [shopName, setShopName] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopCity, setShopCity] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [shopDescription, setShopDescription] = useState('');

  // Barber specific fields
  const [shops, setShops] = useState<ShopWithDistance[]>([]);
  const [selectedShopId, setSelectedShopId] = useState('');
  const [specialties, setSpecialties] = useState('');
  const [yearsExperience, setYearsExperience] = useState('2');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null);

  // Load approved shops so barbers can choose the shop they work at
  useEffect(() => {
    let active = true;
    fetchApprovedShops()
      .then(list => {
        if (!active) return;
        setShops(list);
        setSelectedShopId(prev => prev || list[0]?.id || '');
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  const roles: { value: RegisterableRole; label: string; icon: string; subtitle: string }[] = [
    { value: 'customer', label: 'Customer', icon: '👤', subtitle: 'Discover shops & join live queues' },
    { value: 'shop_owner', label: 'Shop Owner', icon: '🏪', subtitle: 'Register your shop & manage queues' },
    { value: 'barber', label: 'Barber', icon: '✂️', subtitle: 'Join a shop & serve customers' },
  ];

  const activeRoleMeta = roles.find(r => r.value === role)!;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmationMsg(null);

    // Role-specific validation
    if (role === 'shop_owner') {
      if (!shopName.trim() || !shopAddress.trim() || !shopCity.trim()) {
        setError('Please enter your shop name, address, and city.');
        return;
      }
    }
    if (role === 'barber') {
      if (!selectedShopId) {
        setError('Please select the shop you work at.');
        return;
      }
    }

    setLoading(true);

    if (supabaseEnabled) {
      try {
        const supabase = createClient();

        const userMeta: Record<string, string | number> = {
          full_name: fullName.trim(),
          phone: phone.trim(),
          role,
        };

        if (role === 'shop_owner') {
          userMeta.shop_name = shopName.trim();
          userMeta.shop_address = shopAddress.trim();
          userMeta.shop_city = shopCity.trim();
          userMeta.shop_phone = shopPhone.trim() || phone.trim();
          userMeta.shop_description = shopDescription.trim();
        }

        if (role === 'barber') {
          userMeta.shop_id = selectedShopId;
          userMeta.specialties = specialties.trim() || 'Haircut, Beard Trim';
          userMeta.years_experience = parseInt(yearsExperience, 10) || 1;
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: userMeta },
        });

        if (signUpError) {
          const msg = signUpError.message.toLowerCase();
          if (msg.includes('rate limit')) {
            setError(
              'Email rate limit reached in Supabase Auth. Turn off "Confirm email" in Supabase Dashboard → Authentication → Providers → Email for testing, or add users manually in Authentication → Users.'
            );
          } else if (msg.includes('database error saving new user')) {
            setError(
              'Could not save user profile. Make sure you ran the latest handle_new_user() SQL from supabase/schema.sql in your Supabase SQL Editor.'
            );
          } else {
            setError(signUpError.message);
          }
          setLoading(false);
          return;
        }

        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setError('An account with this email already exists. Please sign in instead.');
          setLoading(false);
          return;
        }

        if (data.session) {
          // Safety fallback for shop_owner if DB trigger hasn't been refreshed yet
          if (role === 'shop_owner' && data.user) {
            const { data: existingShop } = await supabase
              .from('shops')
              .select('id')
              .eq('owner_id', data.user.id)
              .limit(1)
              .maybeSingle();

            if (!existingShop) {
              const baseSlug = shopName
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '') || 'shop';
              const slug = `${baseSlug}-${data.user.id.slice(0, 6)}`;
              const defaultHours = Object.fromEntries(
                ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => [
                  day,
                  { open: day === 'sunday' ? '10:00' : '09:00', close: day === 'sunday' ? '20:00' : '21:00', is_closed: false },
                ])
              );
              await supabase.from('shops').insert({
                owner_id: data.user.id,
                name: shopName.trim(),
                slug,
                description: shopDescription.trim() || null,
                address: shopAddress.trim(),
                city: shopCity.trim(),
                phone: shopPhone.trim() || phone.trim(),
                email: email.trim(),
                status: 'pending',
                operating_hours: defaultHours,
                is_active: true,
              });
            }
          }

          router.push(getRoleHomePath(role as UserRole));
          router.refresh();
          return;
        }

        setConfirmationMsg(
          role === 'shop_owner'
            ? 'Shop Owner account created! Please confirm your email to sign in. Your shop will appear as Pending until approved by admin.'
            : role === 'barber'
              ? 'Barber account created! Please confirm your email to sign in and view your shop queue.'
              : 'Account created! Please check your email inbox to confirm your account before signing in.'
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
        shopId: role === 'barber' ? selectedShopId : undefined,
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
          <h2 style={{ fontSize: 'var(--text-2xl)', marginTop: 'var(--space-4)' }}>
            Create {activeRoleMeta.label} Account
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            {activeRoleMeta.subtitle}
          </p>
        </div>

        {/* Role Selection (never allows self-registering as super_admin) */}
        <div className="role-grid">
          {roles.map(r => (
            <button
              key={r.value}
              className={`role-option ${role === r.value ? 'active' : ''}`}
              onClick={() => {
                setRole(r.value);
                setError(null);
                setConfirmationMsg(null);
              }}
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
          {/* Account Details (All Roles) */}
          <div className="section-label">Account Details</div>

          <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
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

          <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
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

          <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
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

          <div className="input-group" style={{ marginBottom: 'var(--space-5)' }}>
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

          {/* ── Shop Owner Specific Fields ── */}
          {role === 'shop_owner' && (
            <div className="role-section animate-fadeIn">
              <div className="section-label">
                <Store size={13} /> Shop Details
              </div>

              <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
                <label className="input-label">Shop Name *</label>
                <div className="input-with-icon">
                  <Store size={18} className="input-icon" />
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Royal Cuts Salon"
                    value={shopName}
                    onChange={e => setShopName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
                <label className="input-label">Shop Address *</label>
                <div className="input-with-icon">
                  <MapPin size={18} className="input-icon" />
                  <input
                    type="text"
                    className="input"
                    placeholder="Shop no., street, landmark"
                    value={shopAddress}
                    onChange={e => setShopAddress(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="two-col" style={{ marginBottom: 'var(--space-3)' }}>
                <div className="input-group">
                  <label className="input-label">City *</label>
                  <div className="input-with-icon">
                    <Building2 size={16} className="input-icon" />
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Indore"
                      value={shopCity}
                      onChange={e => setShopCity(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Shop Phone</label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="Optional"
                    value={shopPhone}
                    onChange={e => setShopPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
                <label className="input-label">Description (Optional)</label>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="Short description of your salon"
                  value={shopDescription}
                  onChange={e => setShopDescription(e.target.value)}
                />
              </div>

              <p className="role-hint">
                New shops start as <strong>Pending</strong> until approved by the platform admin in <code>/admin/shops</code>.
              </p>
            </div>
          )}

          {/* ── Barber Specific Fields ── */}
          {role === 'barber' && (
            <div className="role-section animate-fadeIn">
              <div className="section-label">
                <Scissors size={13} /> Barber Details
              </div>

              <div className="input-group" style={{ marginBottom: 'var(--space-3)' }}>
                <label className="input-label">Select Your Shop *</label>
                <select
                  className="input"
                  value={selectedShopId}
                  onChange={e => setSelectedShopId(e.target.value)}
                  required
                >
                  {shops.length === 0 && (
                    <option value="">No approved shops available yet</option>
                  )}
                  {shops.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.city}
                    </option>
                  ))}
                </select>
              </div>

              <div className="two-col" style={{ marginBottom: 'var(--space-4)' }}>
                <div className="input-group">
                  <label className="input-label">Specialties</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Fade, Beard Trim"
                    value={specialties}
                    onChange={e => setSpecialties(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Experience (yrs)</label>
                  <div className="input-with-icon">
                    <Award size={16} className="input-icon" />
                    <input
                      type="number"
                      className="input"
                      min={0}
                      max={60}
                      value={yearsExperience}
                      onChange={e => setYearsExperience(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <p className="role-hint">
                Your barber profile will be linked to the selected shop immediately upon signup.
              </p>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: 'var(--space-2)' }}
            disabled={loading || (role === 'barber' && shops.length === 0)}
          >
            {loading ? (
              <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }}></span>
            ) : (
              <>
                Create {activeRoleMeta.label} Account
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
          padding: var(--space-6) var(--space-4);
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
          max-width: 520px;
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
        .section-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-muted);
          margin-bottom: var(--space-3);
        }
        .role-section {
          padding-top: var(--space-4);
          margin-bottom: var(--space-4);
          border-top: 1px solid var(--border-light);
        }
        .two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-3);
        }
        .role-hint {
          font-size: 11px;
          color: var(--text-muted);
          margin-top: -6px;
          margin-bottom: var(--space-2);
        }
        .auth-footer {
          text-align: center;
          margin-top: var(--space-6);
          padding-top: var(--space-6);
          border-top: 1px solid var(--border-light);
        }
        @media (max-width: 480px) {
          .two-col {
            grid-template-columns: 1fr;
          }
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
