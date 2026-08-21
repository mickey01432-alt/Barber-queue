'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Scissors, LayoutDashboard, Users, Calendar, Settings,
  DollarSign, Bell, Menu, X, Store, Briefcase, BarChart3, LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export default function ShopOwnerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { href: '/shop/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/shop/barbers', icon: Scissors, label: 'Barbers' },
    { href: '/shop/services', icon: Briefcase, label: 'Services & Pricing' },
    { href: '/shop/appointments', icon: Calendar, label: 'Appointments' },
    { href: '/shop/queue', icon: Users, label: 'Live Queue' },
    { href: '/shop/customers', icon: Users, label: 'Customers' },
    { href: '/shop/earnings', icon: DollarSign, label: 'Earnings' },
    { href: '/shop/settings', icon: Settings, label: 'Shop Settings' },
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
          <button className="btn btn-ghost btn-icon" style={{ position: 'relative' }}>
            <Bell size={20} />
          </button>
          <div className="avatar avatar-sm" style={{ fontSize: 'var(--text-xs)' }}>RC</div>
        </div>
      </header>

      <aside className={cn('sidebar', sidebarOpen && 'open')}>
        <div style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'var(--primary-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Store size={22} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Royal Cuts Salon</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>MG Road, Indore</div>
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

      <main className="main-content">{children}</main>

      <style jsx>{`
        .sidebar-toggle { display: none; }
        @media (max-width: 1024px) { .sidebar-toggle { display: flex; } }
      `}</style>
    </div>
  );
}
