'use client';

import { useState } from 'react';
import { Users, Search, Phone, Star, Scissors, Calendar } from 'lucide-react';
import { formatPrice, getInitials } from '@/lib/utils';

export default function ShopCustomersPage() {
  const [search, setSearch] = useState('');

  const customers = [
    { id: 'c-1', name: 'Arjun Patel', phone: '+91 99876 54321', visits: 12, spent: 2450, lastVisit: 'Today', favBarber: 'Rajesh Kumar', favService: 'Haircut + Beard' },
    { id: 'c-2', name: 'Rohit Verma', phone: '+91 88765 43210', visits: 8, spent: 1200, lastVisit: 'Today', favBarber: 'Amit Sharma', favService: 'Haircut' },
    { id: 'c-3', name: 'Suresh Gupta', phone: '+91 77654 32109', visits: 5, spent: 950, lastVisit: 'Today', favBarber: 'Rajesh Kumar', favService: 'Haircut + Beard' },
    { id: 'c-4', name: 'Priya Mehta', phone: '+91 66543 21098', visits: 3, spent: 650, lastVisit: 'Today', favBarber: 'Rajesh Kumar', favService: 'Haircut' },
    { id: 'c-5', name: 'Aarav Singh', phone: '+91 99887 76655', visits: 15, spent: 3400, lastVisit: '14 days ago', favBarber: 'Rajesh Kumar', favService: 'Fade & Styling' },
  ];

  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search));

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
              <th>Preferred Barber</th>
              <th>Favorite Service</th>
              <th>Last Visit</th>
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
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{c.phone}</td>
                <td>
                  <span className="badge badge-info">{c.visits} visits</span>
                </td>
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
