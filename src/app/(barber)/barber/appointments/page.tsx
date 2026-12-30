'use client';

import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { fetchBarberBookings } from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getInitials } from '@/lib/utils';

interface AppointmentRow {
  id: string;
  name: string;
  service: string;
  time: string;
  token: number;
}

const FALLBACK_APPOINTMENTS: AppointmentRow[] = [
  { id: '1', name: 'Deepak Joshi', service: 'Haircut + Beard', time: '5:00 PM', token: 201 },
  { id: '2', name: 'Mohan Lal', service: 'Hair Styling', time: '6:30 PM', token: 202 },
];

export default function BarberAppointmentsPage() {
  const currentUser = useCurrentUser();
  const barberId = currentUser.barber?.id ?? (isSupabaseConfigured() ? '' : 'barber-1');
  const [appointments, setAppointments] = useState<AppointmentRow[]>(
    isSupabaseConfigured() ? [] : FALLBACK_APPOINTMENTS
  );

  useEffect(() => {
    if (!barberId || !isSupabaseConfigured()) return;
    let active = true;
    fetchBarberBookings(barberId)
      .then(bookings => {
        if (!active) return;
        const scheduled = bookings
          .filter(b => b.booking_type === 'scheduled' && !['cancelled', 'completed'].includes(b.status))
          .map(b => ({
            id: b.id,
            name: b.customer_name,
            service: b.service?.name ?? 'Appointment',
            time: b.scheduled_at
              ? new Date(b.scheduled_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
              : 'Scheduled',
            token: b.token_number,
          }));
        setAppointments(scheduled);
      })
      .catch(console.error);
    return () => {
      active = false;
    };
  }, [barberId]);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">Today&apos;s scheduled appointments</p>
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state-title">No Scheduled Appointments</h3>
          <p className="empty-state-description">Upcoming scheduled appointments will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {appointments.map(apt => (
            <div key={apt.id} className="card" style={{ padding: 'var(--space-5)' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="avatar avatar-md" style={{ fontSize: 'var(--text-sm)' }}>
                    {getInitials(apt.name)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{apt.name}</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{apt.service}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="flex items-center gap-1" style={{ fontWeight: 600 }}>
                    <Clock size={14} /> {apt.time}
                  </div>
                  <span className="badge badge-primary" style={{ marginTop: 4 }}>Token #{apt.token}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
