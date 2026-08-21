'use client';

import { useState } from 'react';
import { Users, Search, Phone, Mail, ShieldAlert } from 'lucide-react';
import { getInitials } from '@/lib/utils';

export default function AdminCustomersPage() {
  const [search, setSearch] = useState('');

  const customers = [
    { id: 'usr-1', name: 'Aarav Singh', phone: '+91 99887 76655', email: 'aarav@email.com', city: 'Indore', bookings: 15, status: 'active', joined: 'Jun 2024' },
    { id: 'usr-2', name: 'Arjun Patel', phone: '+91 99876 54321', email: 'arjun.p@email.com', city: 'Indore', bookings: 12, status: 'active', joined: 'Jul 2024' },
    { id: 'usr-3', name: 'Rohit Verma', phone: '+91 88765 43210', email: 'rohit@email.com', city: 'Indore', bookings: 8, status: 'active', joined: 'Aug 2024' },
    { id: 'usr-4', name: 'Suresh Gupta', phone: '+91 77654 32109', email: 'suresh.g@email.com', city: 'Indore', bookings: 5, status: 'active', joined: 'Sep 2024' },
    { id: 'usr-5', name: 'Priya Mehta', phone: '+91 66543 21098', email: 'priya.m@email.com', city: 'Indore', bookings: 3, status: 'active', joined: 'Oct 2024' },
  ];

  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search));

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Customers</h1>
          <p className="page-subtitle">Manage customer accounts, bookings history & account status</p>
        </div>
      </div>

      <div className="input-with-icon mb-6" style={{ maxWidth: 400 }}>
        <Search size={18} className="input-icon" />
        <input
          type="text"
          className="input"
          placeholder="Search by customer name, phone..."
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
              <th>City</th>
              <th>Total Bookings</th>
              <th>Joined</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="avatar avatar-xs">{getInitials(c.name)}</div>
                    <strong>{c.name}</strong>
                  </div>
                </td>
                <td style={{ fontSize: 'var(--text-xs)' }}>{c.phone}</td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{c.email}</td>
                <td>{c.city}</td>
                <td><span className="badge badge-info">{c.bookings} bookings</span></td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{c.joined}</td>
                <td><span className="badge badge-success">{c.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
