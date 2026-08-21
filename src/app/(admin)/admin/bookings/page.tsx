'use client';

import { useState } from 'react';
import { Calendar, Search, Clock, DollarSign } from 'lucide-react';
import { formatPrice, getInitials } from '@/lib/utils';

export default function AdminBookingsPage() {
  const [search, setSearch] = useState('');

  const bookings = [
    { id: 'b-101', customer: 'Arjun Patel', shop: 'Royal Cuts Salon', barber: 'Rajesh Kumar', service: 'Haircut + Beard', type: 'queue', token: 101, status: 'completed', price: 200, time: '10:15 AM' },
    { id: 'b-102', customer: 'Rohit Verma', shop: 'Royal Cuts Salon', barber: 'Rajesh Kumar', service: 'Haircut', type: 'queue', token: 102, status: 'in_service', price: 150, time: '10:45 AM' },
    { id: 'b-103', customer: 'Suresh Gupta', shop: 'Royal Cuts Salon', barber: 'Rajesh Kumar', service: 'Haircut + Beard', type: 'walkin', token: 103, status: 'waiting', price: 200, time: '11:05 AM' },
    { id: 'b-104', customer: 'Priya Mehta', shop: 'Urban Barbershop', barber: 'Amit Sharma', service: 'Hair Styling', type: 'qr', token: 104, status: 'waiting', price: 250, time: '11:15 AM' },
    { id: 'b-105', customer: 'Aarav Singh', shop: 'The Gentleman\'s Den', barber: 'Vikram Singh', service: 'Hot Towel Shave', type: 'scheduled', token: 105, status: 'confirmed', price: 120, time: '02:30 PM' },
  ];

  const filtered = bookings.filter(b => b.customer.toLowerCase().includes(search.toLowerCase()) || b.shop.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Global Bookings Monitor</h1>
          <p className="page-subtitle">Track all online, queue, QR and walk-in bookings across the platform</p>
        </div>
      </div>

      <div className="input-with-icon mb-6" style={{ maxWidth: 400 }}>
        <Search size={18} className="input-icon" />
        <input
          type="text"
          className="input"
          placeholder="Search by customer or shop..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Token</th>
              <th>Customer</th>
              <th>Shop</th>
              <th>Barber</th>
              <th>Service</th>
              <th>Channel</th>
              <th>Price</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(b => (
              <tr key={b.id}>
                <td><span className="token" style={{ fontSize: '10px' }}>#{b.token}</span></td>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="avatar avatar-xs">{getInitials(b.customer)}</div>
                    <strong>{b.customer}</strong>
                  </div>
                </td>
                <td style={{ fontSize: 'var(--text-xs)' }}>{b.shop}</td>
                <td>{b.barber}</td>
                <td>{b.service}</td>
                <td>
                  <span className="badge" style={{ fontSize: '9px', background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>
                    {b.type.toUpperCase()}
                  </span>
                </td>
                <td style={{ fontWeight: 700 }}>{formatPrice(b.price)}</td>
                <td>
                  <span className={`badge ${
                    b.status === 'completed' ? 'badge-success' :
                    b.status === 'in_service' ? 'badge-live' :
                    b.status === 'confirmed' ? 'badge-primary' : 'badge-warning'
                  }`}>
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
