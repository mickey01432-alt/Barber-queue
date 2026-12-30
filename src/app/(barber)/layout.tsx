'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Scissors, LayoutDashboard, Users, Calendar, Coffee, LogOut,
  DollarSign, Bell, Menu, X, CheckCheck
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';
import { useCurrentUser } from '@/lib/use-current-user';
import { signOutUser } from '@/lib/auth';

export default function BarberLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useCurrentUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const displayName = currentUser.barber?.display_name || currentUser.name || 'Barber';
  const displayShop = currentUser.shop?.name || 'Barber Shop';
  const initials = getInitials(displayName);

  const handleSignOut = async () => {
    await signOutUser();
    router.push('/login');
    router.refresh();
  };

  const [notifications, setNotifications] = useState([
    { id: 'n1', title: 'New walk-in added', body: 'Amit Shah joined the queue — Token #103', time: '2 min ago', read: false },
    { id: 'n2', title: 'Customer near turn', body: 'Priya Sharma is 2 people away from being served', time: '8 min ago', read: false },
    { id: 'n3', title: 'Appointment reminder', body: 'Scheduled appointment at 6:00 PM — Mohit Jain', time: '22 min ago', read: true },
    { id: 'n4', title: 'Break approved', body: 'Your break request for 15 min has been noted', time: '1 hr ago', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const navItems = [
    { href: '/barber/today', icon: LayoutDashboard, label: 'Today' },
    { href: '/barber/queue', icon: Users, label: 'My Queue' },
    { href: '/barber/appointments', icon: Calendar, label: 'Appointments' },
    { href: '/barber/break', icon: Coffee, label: 'Break / Leave' },
    { href: '/barber/earnings', icon: DollarSign, label: 'Earnings' },
  ];

  return (
    <div className="barber-layout">
      <header className="header">
        <div className="flex items-center gap-3">
          <button className="btn btn-ghost btn-icon sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link href="/barber/today" className="header-logo">
            <div className="header-logo-icon">
              <Scissors size={18} />
            </div>
            <span>Mera <span className="text-gradient">Number</span></span>
          </Link>
          <span className="badge badge-primary" style={{ marginLeft: 'var(--space-2)' }}>Barber</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Notification Bell */}
          <div ref={notifRef} style={{ position: 'relative' }}>
            <button
              className="btn btn-ghost btn-icon"
              style={{ position: 'relative' }}
              onClick={() => setNotifOpen(o => !o)}
              aria-label="Notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 8, height: 8,
                  background: 'var(--danger)',
                  borderRadius: '50%',
                  border: '2px solid var(--bg-base)',
                }} />
              )}
            </button>

            {notifOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                width: 320, background: 'var(--bg-card)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)', zIndex: 200,
                overflow: 'hidden',
              }}>
                {/* Header */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: 'var(--space-4)', borderBottom: '1px solid var(--border-light)',
                }}>
                  <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    Notifications {unreadCount > 0 && (
                      <span style={{
                        marginLeft: 6, background: 'var(--danger)', color: '#fff',
                        borderRadius: 99, padding: '1px 7px', fontSize: 10,
                      }}>{unreadCount}</span>
                    )}
                  </span>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: 'var(--text-xs)', gap: 4 }}
                    onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                  >
                    <CheckCheck size={13} /> Mark all read
                  </button>
                </div>
                {/* List */}
                <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))}
                      style={{
                        padding: 'var(--space-3) var(--space-4)',
                        borderBottom: '1px solid var(--border-light)',
                        cursor: 'pointer',
                        background: n.read ? 'transparent' : 'rgba(109,8,8,0.06)',
                        transition: 'background 0.15s',
                      }}
                    >
                      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        {!n.read && (
                          <span style={{
                            marginTop: 6, flexShrink: 0,
                            width: 7, height: 7,
                            borderRadius: '50%', background: 'var(--danger)',
                          }} />
                        )}
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: n.read ? 400 : 600, fontSize: 'var(--text-sm)' }}>{n.title}</div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{n.body}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{n.time}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: 'var(--space-3)', textAlign: 'center', borderTop: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Only showing today&apos;s notifications</span>
                </div>
              </div>
            )}
          </div>

          <div className="avatar avatar-sm" style={{ fontSize: 'var(--text-xs)' }}>{initials}</div>
        </div>
      </header>

      <aside className={cn('sidebar', sidebarOpen && 'open')}>
        <div className="sidebar-profile" style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <div className="avatar avatar-lg" style={{ fontSize: 'var(--text-lg)' }}>{initials}</div>
            <div>
              <div style={{ fontWeight: 700 }}>{displayName}</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{displayShop}</div>
              <div className="flex items-center gap-1" style={{ marginTop: 2 }}>
                <span className="status-dot status-dot-online"></span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--success)' }}>Active</span>
              </div>
            </div>
          </div>
        </div>

        <div className="sidebar-section">Menu</div>
        <nav className="sidebar-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn('sidebar-link', pathname === item.href && 'active')}
                onClick={() => setSidebarOpen(false)}
              >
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

      <main className="main-content">
        {children}
      </main>

      <style jsx>{`
        .sidebar-toggle { display: none; }
        @media (max-width: 1024px) {
          .sidebar-toggle { display: flex; }
        }
      `}</style>
    </div>
  );
}
