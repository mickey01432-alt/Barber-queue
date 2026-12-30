'use client';

import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { fetchShopBookings } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { useCurrentUser } from '@/lib/use-current-user';
import { formatPrice, formatDate, getInitials } from '@/lib/utils';

interface CustomerRow {
  key: string;
  name: string;
  phone: string;
  visits: number;
  spent: number;
  lastVisit: string;
  favBarber: string;
  favService: string;
}

const FALLBACK_CUSTOMERS: CustomerRow[] = [
  { key: 'c-1', name: 'Arjun Patel', phone: '+91 99876 54321', visits: 12, spent: 2450, lastVisit: 'Today', favBarber: 'Rajesh Kumar', favService: 'Haircut + Beard' },
  { key: 'c-2', name: 'Rohit Verma', phone: '+91 88765 43210', visits: 8, spent: 1200, lastVisit: 'Today', favBarber: 'Amit Sharma', favService: 'Haircut' },
  { key: 'c-3', name: 'Suresh Gupta', phone: '+91 77654 32109', visits: 5, spent: 950, lastVisit: 'Today', favBarber: 'Rajesh Kumar', favService: 'Haircut + Beard' },
];

export default function ShopCustomersPage() {
  const currentUser = useCurrentUser();
  const shopId = currentUser.shop?.id ?? (isSupabaseConfigured() ? '' : 'shop-1');
  const [customers, setCustomers] = useState<CustomerRow[]>(
    isSupabaseConfigured() ? [] : FALLBACK_CUSTOMERS
  );
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!shopId || !isSupabaseConfigured()) return;
    let active = true;
    fetchShopBookings(shopId)
      .then(bookings => {
        if (!active) return;
        const map = new Map<string, CustomerRow>();
        for (const b of bookings) {
          const key = b.customer_phone || b.customer_name;
          const cur = map.get(key) ?? {
            key,
            name: b.customer_name,
            phone: b.customer_phone,
            visits: 0,
            spent: 0,
            lastVisit: formatDate(b.created_at),
            favBarber: b.barber?.display_name ?? '—',
            favService: b.service?.name ?? '—',
          };
          cur.visits += 1;
          if (b.status === 'completed') cur.spent += b.service?.price ?? 0;
          map.set(key, cur);
        }
        setCustomers(Array.from(map.values()));
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [shopId]);

  const filtered = customers.filter(
    c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Database</h1>
          <p className="page-subtitle">Track customer retention, visit frequency, and favorite styles</p>
        </div>
      </div>

      <div className="input-with-icon mb-6" style={{ maxWidth: 400 }}>
        <Search size={18} className="input-icon" />
        <input
          type="text"
          className="input"
          placeholder="Search by name or phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>Total Visits</th>
              <th>Total Spent</th>
              <th>Last Barber</th>
              <th>Last Service</th>
              <th>Last Visit</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                  No customers found yet.
                </td>
              </tr>
            )}
            {filtered.map(c => (
              <tr key={c.key}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="avatar avatar-xs">{getInitials(c.name)}</div>
                    <strong>{c.name}</strong>
                  </div>
                </td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{c.phone}</td>
                <td><span className="badge badge-info">{c.visits} visits</span></td>
                <td style={{ fontWeight: 700, color: 'var(--primary-light)' }}>{formatPrice(c.spent)}</td>
                <td>{c.favBarber}</td>
                <td>{c.favService}</td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{c.lastVisit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
