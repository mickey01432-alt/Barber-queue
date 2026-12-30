'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Scissors, LayoutDashboard, Store, Users, Calendar,
  BarChart3, DollarSign, Settings, Bell, Menu, X, LogOut, Shield, Activity
} from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useState } from 'react';
import { useCurrentUser } from '@/lib/use-current-user';
import { signOutUser } from '@/lib/auth';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useCurrentUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOutUser();
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/admin/shops', icon: Store, label: 'Shops' },
    { href: '/admin/barbers', icon: Scissors, label: 'Barbers' },
    { href: '/admin/customers', icon: Users, label: 'Customers' },
    { href: '/admin/bookings', icon: Calendar, label: 'Bookings' },
    { href: '/admin/queue-monitor', icon: Activity, label: 'Queue Monitor' },
    { href: '/admin/commissions', icon: DollarSign, label: 'Commissions' },
    { href: '/admin/reports', icon: BarChart3, label: 'Reports' },
    { href: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="admin-layout">
      <header className="header">
        <div className="flex items-center gap-3">
          <button className="btn btn-ghost btn-icon sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link href="/admin/dashboard" className="header-logo">
            <div className="header-logo-icon"><Scissors size={18} /></div>
            <span>Mera <span className="text-gradient">Number</span></span>
          </Link>
          <span className="badge badge-danger" style={{ marginLeft: 'var(--space-2)' }}>
            <Shield size={10} /> Admin
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-ghost btn-icon"><Bell size={20} /></button>
          <div className="avatar avatar-sm" style={{ fontSize: 'var(--text-xs)', background: 'linear-gradient(135deg, #FF7675, #fd79a8)' }}>
            {getInitials(currentUser.name || 'SA')}
          </div>
        </div>
      </header>

      <aside className={cn('sidebar', sidebarOpen && 'open')}>
        <div style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
          <div className="flex items-center gap-3">
            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, #FF7675, #fd79a8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={22} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Super Admin</div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Platform Control</div>
            </div>
          </div>
        </div>

        <div className="sidebar-section">Platform</div>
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
