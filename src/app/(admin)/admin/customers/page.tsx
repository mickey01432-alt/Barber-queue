'use client';

import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { fetchAllCustomersAdmin } from '@/lib/data-service';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { formatDate, getInitials } from '@/lib/utils';

interface AdminCustomerRow {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  created_at: string;
}

const FALLBACK_CUSTOMERS: AdminCustomerRow[] = [
  { id: 'usr-1', full_name: 'Aarav Singh', phone: '+91 99887 76655', email: 'aarav@email.com', created_at: '2024-06-01T00:00:00Z' },
  { id: 'usr-2', full_name: 'Arjun Patel', phone: '+91 99876 54321', email: 'arjun.p@email.com', created_at: '2024-07-01T00:00:00Z' },
];

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomerRow[]>(
    isSupabaseConfigured() ? [] : FALLBACK_CUSTOMERS
  );
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    fetchAllCustomersAdmin()
      .then(data => {
        if (active) setCustomers(data);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  const filtered = customers.filter(
    c =>
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone ?? '').includes(search) ||
      (c.email ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Customers</h1>
          <p className="page-subtitle">Manage registered customer accounts</p>
        </div>
      </div>

      <div className="input-with-icon mb-6" style={{ maxWidth: 400 }}>
        <Search size={18} className="input-icon" />
        <input
          type="text"
          className="input"
          placeholder="Search by customer name, phone or email..."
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
              <th>Email</th>
              <th>Joined</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-6)', color: 'var(--text-muted)' }}>
                  No registered customers found.
                </td>
              </tr>
            )}
            {filtered.map(c => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="avatar avatar-xs">{getInitials(c.full_name)}</div>
                    <strong>{c.full_name}</strong>
                  </div>
                </td>
                <td style={{ fontSize: 'var(--text-xs)' }}>{c.phone || '—'}</td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{c.email || '—'}</td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{formatDate(c.created_at)}</td>
                <td><span className="badge badge-success">active</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
