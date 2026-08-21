'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Scissors, LayoutDashboard, Users, Calendar, Coffee, LogOut,
  Clock, DollarSign, Bell, Menu, X, Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export default function BarberLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
          <Link href="/barber/today" className="btn btn-ghost btn-icon" style={{ position: 'relative' }}>
            <Bell size={20} />
            <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, background: 'var(--danger)', borderRadius: '50%', border: '2px solid var(--bg-base)' }}></span>
          </Link>
          <div className="avatar avatar-sm" style={{ fontSize: 'var(--text-xs)' }}>RK</div>
        </div>
      </header>

      <aside className={cn('sidebar', sidebarOpen && 'open')}>
        <div className="sidebar-profile" style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <div className="avatar avatar-lg" style={{ fontSize: 'var(--text-lg)' }}>RK</div>
            <div>
              <div style={{ fontWeight: 700 }}>Rajesh Kumar</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Royal Cuts Salon</div>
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
            onClick={() => {
              if (typeof window !== 'undefined') {
                document.cookie = 'meranumber_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
                localStorage.removeItem('meranumber_session');
                window.location.href = '/login';
              }
            }}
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
