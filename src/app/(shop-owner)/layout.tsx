'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Scissors, LayoutDashboard, Users, Calendar, Settings,
  DollarSign, Bell, Menu, X, Store, Briefcase, LogOut,
  ChevronDown, UserCircle2, CheckCheck, ShieldCheck
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';
import { useCurrentUser } from '@/lib/use-current-user';
import { signOutUser } from '@/lib/auth';

export default function ShopOwnerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useCurrentUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const shopName = currentUser.shop?.name || currentUser.name || 'My Shop';
  const shopLocation = currentUser.shop?.city || currentUser.shop?.address || 'Shop Owner';
  const shopInitials = getInitials(shopName);

  const handleSignOut = async () => {
    setProfileOpen(false);
    await signOutUser();
    router.push('/login');
    router.refresh();
  };

  const [notifications, setNotifications] = useState([
    { id: 'n1', title: 'New booking confirmed', body: 'Arjun Mehta booked Haircut + Beard at 4:30 PM', time: '5 min ago', read: false },
    { id: 'n2', title: 'Walk-in added', body: 'Token #42 — Suresh Patel walked in', time: '12 min ago', read: false },
    { id: 'n3', title: 'Barber on break', body: 'Rajesh Kumar started a 15 min break', time: '30 min ago', read: true },
    { id: 'n4', title: 'Daily summary ready', body: '18 customers served, ₹4,200 earned today', time: '1 hr ago', read: true },
  ]);
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const navItems = [
    { href: '/shop/dashboard',      icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/shop/barbers',         icon: Scissors,        label: 'Barbers' },
    { href: '/shop/services',        icon: Briefcase,       label: 'Services & Pricing' },
    { href: '/shop/appointments',    icon: Calendar,        label: 'Appointments' },
    { href: '/shop/queue',           icon: Users,           label: 'Live Queue' },
    { href: '/shop/customers',       icon: Users,           label: 'Customers' },
    { href: '/shop/earnings',        icon: DollarSign,      label: 'Earnings' },
    { href: '/shop/access-control',  icon: ShieldCheck,     label: 'Access Control' },
    { href: '/shop/settings',        icon: Settings,        label: 'Shop Settings' },
  ];

  return (
    <div className="shop-layout">
      <header className="header">
        <div className="flex items-center gap-3">
          <button className="btn btn-ghost btn-icon sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link href="/shop/dashboard" className="header-logo">
            <div className="header-logo-icon"><Scissors size={18} /></div>
            <span>Mera <span className="text-gradient">Number</span></span>
          </Link>
          <span className="badge badge-success" style={{ marginLeft: 'var(--space-2)' }}>Shop Owner</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Notification Bell */}
          <div ref={notifRef} style={{ position: 'relative' }}>
            <button
              className="btn btn-ghost btn-icon"
              style={{ position: 'relative' }}
              onClick={() => { setNotifOpen(o => !o); setProfileOpen(false); }}
              aria-label="Notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 8, height: 8,
                  background: 'var(--danger)', borderRadius: '50%',
                  border: '2px solid var(--bg-base)',
                }} />
              )}
            </button>
            {notifOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                width: 300, background: 'var(--bg-card)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)', zIndex: 200, overflow: 'hidden',
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: 'var(--space-4)', borderBottom: '1px solid var(--border-light)',
                }}>
                  <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    Notifications {unreadCount > 0 && (
                      <span style={{ marginLeft: 6, background: 'var(--danger)', color: '#fff', borderRadius: 99, padding: '1px 7px', fontSize: 10 }}>{unreadCount}</span>
                    )}
                  </span>
                  <button className="btn btn-ghost btn-sm" style={{ fontSize: 'var(--text-xs)', gap: 4 }}
                    onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                  >
                    <CheckCheck size={13} /> Mark all read
                  </button>
                </div>
                <div style={{ maxHeight: 260, overflowY: 'auto' }}>
                  {notifications.map(n => (
                    <div key={n.id}
                      onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))}
                      style={{
                        padding: 'var(--space-3) var(--space-4)',
                        borderBottom: '1px solid var(--border-light)',
                        cursor: 'pointer',
                        background: n.read ? 'transparent' : 'rgba(109,8,8,0.06)',
                      }}
                    >
                      <div style={{ display: 'flex', gap: 8 }}>
                        {!n.read && <span style={{ marginTop: 6, width: 7, height: 7, borderRadius: '50%', background: 'var(--danger)', flexShrink: 0 }} />}
                        <div>
                          <div style={{ fontWeight: n.read ? 400 : 600, fontSize: 'var(--text-sm)' }}>{n.title}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{n.body}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>{n.time}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div ref={profileRef} style={{ position: 'relative' }}>
            <button
              onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'none', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-full)', padding: '4px 10px 4px 4px',
                cursor: 'pointer', color: 'var(--text-primary)',
              }}
            >
              <div className="avatar avatar-sm" style={{ fontSize: 'var(--text-xs)' }}>{shopInitials}</div>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{shopName}</span>
              <ChevronDown size={14} style={{ opacity: 0.6, transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {profileOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                width: 220, background: 'var(--bg-card)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)', zIndex: 200, overflow: 'hidden',
              }}>
                {/* Profile info header */}
                <div style={{ padding: 'var(--space-4)', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{shopName}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>Shop Owner · {shopLocation}</div>
                </div>
                {/* Menu items */}
                <div style={{ padding: 'var(--space-2) 0' }}>
                  <Link href="/shop/settings"
                    onClick={() => setProfileOpen(false)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: 'var(--space-2) var(--space-4)',
                      fontSize: 'var(--text-sm)', color: 'var(--text-primary)',
                      textDecoration: 'none',
                    }}
                    className="dropdown-item"
                  >
                    <Settings size={15} /> Shop Settings
                  </Link>
                  <Link href="/shop/barbers"
                    onClick={() => setProfileOpen(false)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: 'var(--space-2) var(--space-4)',
                      fontSize: 'var(--text-sm)', color: 'var(--text-primary)',
                      textDecoration: 'none',
                    }}
                    className="dropdown-item"
                  >
                    <UserCircle2 size={15} /> Manage Barbers
                  </Link>
                </div>
                <div style={{ borderTop: '1px solid var(--border-light)', padding: 'var(--space-2) 0' }}>
                  <button
                    onClick={handleSignOut}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                      padding: 'var(--space-2) var(--space-4)',
                      fontSize: 'var(--text-sm)', color: 'var(--danger)',
                      background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
                    }}
                    className="dropdown-item"
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <aside className={cn('sidebar', sidebarOpen && 'open')}>
        <div style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--primary-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Store size={22} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>{shopName}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{shopLocation}</div>
            </div>
          </div>
        </div>

        <div className="sidebar-section">Management</div>
        <nav className="sidebar-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={cn('sidebar-link', pathname === item.href && 'active')} onClick={() => setSidebarOpen(false)}>
                <Icon size={20} className="sidebar-icon" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-section" style={{ marginTop: 'auto', paddingTop: 'var(--space-8)' }}>Account</div>
        <nav className="sidebar-nav">
          <button
            onClick={handleSignOut}
            className="sidebar-link"
            style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
          >
            <LogOut size={20} className="sidebar-icon" />
            <span>Sign Out</span>
          </button>
        </nav>
      </aside>

      <main className="main-content">{children}</main>

      <style jsx>{`
        .sidebar-toggle { display: none; }
        @media (max-width: 1024px) { .sidebar-toggle { display: flex; } }
      `}</style>
    </div>
  );
}
