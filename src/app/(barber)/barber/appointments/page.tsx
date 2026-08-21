'use client';
import { Calendar, Clock } from 'lucide-react';

export default function BarberAppointmentsPage() {
  const appointments = [
    { name: 'Deepak Joshi', service: 'Haircut + Beard', time: '5:00 PM', token: 201 },
    { name: 'Mohan Lal', service: 'Hair Styling', time: '6:30 PM', token: 202 },
  ];

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div><h1 className="page-title">Appointments</h1><p className="page-subtitle">Today&apos;s scheduled appointments</p></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {appointments.map((apt, i) => (
          <div key={i} className="card" style={{ padding: 'var(--space-5)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="avatar avatar-md" style={{ fontSize: 'var(--text-sm)' }}>{apt.name.split(' ').map(n=>n[0]).join('')}</div>
                <div>
                  <div style={{ fontWeight: 600 }}>{apt.name}</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{apt.service}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="flex items-center gap-1" style={{ fontWeight: 600 }}><Clock size={14} /> {apt.time}</div>
                <span className="badge badge-primary" style={{ marginTop: 4 }}>Token #{apt.token}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
