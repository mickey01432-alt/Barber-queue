'use client';

import { useState } from 'react';
import { Calendar, Clock, Phone, CheckCircle2, XCircle, Search, Filter } from 'lucide-react';
import { mockBarbers, mockServices } from '@/lib/mock-data';
import { formatPrice, getInitials } from '@/lib/utils';

export default function ShopAppointmentsPage() {
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed'>('all');
  const [search, setSearch] = useState('');

  const appointments = [
    { id: 'apt-1', name: 'Rohan Deshmukh', phone: '+91 98765 11223', barber: 'Rajesh Kumar', service: 'Haircut + Beard', time: '10:30 AM', date: 'Today', status: 'confirmed', price: 200 },
    { id: 'apt-2', name: 'Karthik Rao', phone: '+91 97654 22334', barber: 'Amit Sharma', service: 'Hair Styling', time: '11:15 AM', date: 'Today', status: 'pending', price: 250 },
    { id: 'apt-3', name: 'Manish Pandey', phone: '+91 96543 33445', barber: 'Vikram Singh', service: 'Hot Towel Shave', time: '02:00 PM', date: 'Today', status: 'confirmed', price: 120 },
    { id: 'apt-4', name: 'Ankit Tiwari', phone: '+91 95432 44556', barber: 'Rajesh Kumar', service: 'Haircut', time: '04:30 PM', date: 'Today', status: 'confirmed', price: 150 },
    { id: 'apt-5', name: 'Gaurav Saxena', phone: '+91 94321 55667', barber: 'Amit Sharma', service: 'Beard Trim', time: '05:00 PM', date: 'Today', status: 'pending', price: 80 },
  ];

  const filteredApts = appointments.filter(apt => {
    if (filter !== 'all' && apt.status !== filter) return false;
    if (search && !apt.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">Manage upcoming and scheduled appointments</p>
        </div>
      </div>

      <div className="flex justify-between items-center gap-4 mb-6 flex-wrap">
        <div className="input-with-icon" style={{ flex: 1, minWidth: 260 }}>
          <Search size={18} className="input-icon" />
          <input
            type="text"
            className="input"
            placeholder="Search customer name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {(['all', 'pending', 'confirmed', 'completed'] as const).map(tab => (
            <button
              key={tab}
              className={`tab ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>Barber</th>
              <th>Service</th>
              <th>Schedule</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredApts.map(apt => (
              <tr key={apt.id}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="avatar avatar-xs">{getInitials(apt.name)}</div>
                    <strong>{apt.name}</strong>
                  </div>
                </td>
                <td style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{apt.phone}</td>
                <td>{apt.barber}</td>
                <td>{apt.service}</td>
                <td>
                  <div className="flex items-center gap-1 text-xs">
                    <Clock size={12} />
                    <span>{apt.time} ({apt.date})</span>
                  </div>
                </td>
                <td style={{ fontWeight: 700 }}>{formatPrice(apt.price)}</td>
                <td>
                  <span className={`badge ${apt.status === 'confirmed' ? 'badge-success' : 'badge-warning'}`}>
                    {apt.status}
                  </span>
                </td>
                <td>
                  <div className="flex gap-1">
                    <button className="btn btn-ghost btn-sm" title="Confirm">
                      <CheckCircle2 size={16} color="var(--success)" />
                    </button>
                    <button className="btn btn-ghost btn-sm" title="Cancel">
                      <XCircle size={16} color="var(--danger)" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
