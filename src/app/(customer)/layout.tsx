'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scissors, Home, CalendarDays, Clock, User, Bell } from 'lucide-react';
import { cn, getInitials } from '@/lib/utils';
import { useCurrentUser } from '@/lib/use-current-user';

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentUser = useCurrentUser();
  const initials = getInitials(currentUser.name || 'U');

  const navItems = [
    { href: '/customer/home', icon: Home, label: 'Home' },
    { href: '/customer/bookings', icon: CalendarDays, label: 'Bookings' },
    { href: '/customer/history', icon: Clock, label: 'History' },
    { href: '/customer/notifications', icon: Bell, label: 'Alerts' },
    { href: '/customer/profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="customer-layout">
      {/* Header */}
      <header className="header">
        <Link href="/customer/home" className="header-logo">
          <div className="header-logo-icon">
            <Scissors size={18} />
          </div>
          <span>Mera <span className="text-gradient">Number</span></span>
        </Link>

        <nav className="header-nav">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={cn('header-nav-link', pathname === item.href && 'active')}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/customer/notifications" className="btn btn-ghost btn-icon" style={{ position: 'relative' }}>
            <Bell size={20} />
            <span style={{
              position: 'absolute', top: 6, right: 6, width: 8, height: 8,
              background: 'var(--danger)', borderRadius: '50%', border: '2px solid var(--bg-base)'
            }}></span>
          </Link>
          <Link href="/customer/profile" className="avatar avatar-sm" style={{ fontSize: 'var(--text-xs)' }}>
            {initials}
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="main-content-full" style={{ paddingBottom: '80px' }}>
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav">
        <div className="mobile-nav-items">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn('mobile-nav-item', pathname === item.href && 'active')}
              >
                <Icon size={22} className="mobile-nav-icon" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
