'use client';

import { Coffee, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { toggleBarberBreakRecord, setBarberLeaveRecord } from '@/lib/data-service';
import { useCurrentUser } from '@/lib/use-current-user';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export default function BarberBreakPage() {
  const currentUser = useCurrentUser();
  const barberId = currentUser.barber?.id ?? (isSupabaseConfigured() ? '' : 'barber-1');

  const [breakOverride, setBreakOverride] = useState<boolean | null>(null);
  const [breakDuration, setBreakDuration] = useState('15');
  const [leaveDate, setLeaveDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveApplied, setLeaveApplied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const isOnBreak = breakOverride ?? Boolean(currentUser.barber?.is_on_break);

  const handleToggleBreak = async () => {
    const nextBreak = !isOnBreak;
    setError(null);
    setBreakOverride(nextBreak);
    if (!barberId) return;
    try {
      await toggleBarberBreakRecord(barberId, nextBreak, parseInt(breakDuration, 10));
    } catch (err) {
      setBreakOverride(!nextBreak);
      setError(err instanceof Error ? err.message : 'Failed to update break status.');
    }
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveDate) {
      setError('Please select a leave date.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      if (barberId) {
        await setBarberLeaveRecord(barberId, leaveDate);
      }
      setLeaveApplied(
        `Leave marked for ${new Date(leaveDate).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}${leaveReason.trim() ? ` (${leaveReason.trim()})` : ''}.`
      );
      setLeaveReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply for leave.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Break &amp; Leave</h1>
          <p className="page-subtitle">Manage your availability</p>
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 'var(--space-3)', marginBottom: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger)', color: 'var(--danger)', fontSize: 'var(--text-sm)' }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {/* Break */}
      <div className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'rgba(253,203,110,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Coffee size={24} color="var(--warning)" />
            </div>
            <div>
              <h3>Break Mode</h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Pause your queue temporarily</p>
            </div>
          </div>
          <button
            type="button"
            className={`btn ${isOnBreak ? 'btn-success' : 'btn-outline'}`}
            onClick={handleToggleBreak}
          >
            {isOnBreak ? 'End Break' : 'Start Break'}
          </button>
        </div>
        {!isOnBreak && (
          <div className="input-group">
            <label className="input-label">Break Duration (minutes)</label>
            <select className="input" value={breakDuration} onChange={e => setBreakDuration(e.target.value)}>
              <option value="10">10 minutes</option>
              <option value="15">15 minutes</option>
              <option value="20">20 minutes</option>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">1 hour</option>
            </select>
          </div>
        )}
        {isOnBreak && (
          <div style={{ padding: 'var(--space-4)', background: 'rgba(253,203,110,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(253,203,110,0.3)' }}>
            <p style={{ color: 'var(--warning)', fontWeight: 600 }}>You&apos;re currently on break</p>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Customers in your queue see updated wait times automatically.</p>
          </div>
        )}
      </div>

      {/* Leave */}
      <form onSubmit={handleApplyLeave} className="card" style={{ padding: 'var(--space-6)' }}>
        <div className="flex items-center gap-3 mb-6">
          <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'rgba(255,118,117,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Calendar size={24} color="var(--danger)" />
          </div>
          <div>
            <h3>Leave Management</h3>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Mark yourself unavailable for a day</p>
          </div>
        </div>

        {leaveApplied && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 'var(--space-3)', marginBottom: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--success)', background: 'rgba(93,140,102,0.12)', color: 'var(--success)', fontSize: 'var(--text-sm)' }}>
            <CheckCircle2 size={15} /> {leaveApplied}
          </div>
        )}

        <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
          <label className="input-label">Leave Date</label>
          <input
            type="date"
            className="input"
            value={leaveDate}
            onChange={e => setLeaveDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            required
          />
        </div>
        <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
          <label className="input-label">Reason (optional)</label>
          <input
            className="input"
            placeholder="e.g., Personal leave"
            value={leaveReason}
            onChange={e => setLeaveReason(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-danger" style={{ width: '100%' }} disabled={saving}>
          {saving ? 'Applying…' : 'Apply for Leave'}
        </button>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-3)', textAlign: 'center' }}>
          Customers will see you marked as On Leave when choosing a barber.
        </p>
      </form>
    </div>
  );
}
