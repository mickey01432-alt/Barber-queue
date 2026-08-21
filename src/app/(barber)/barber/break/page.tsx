'use client';
import { Coffee, Calendar, Clock, ToggleLeft, ToggleRight } from 'lucide-react';
import { useState } from 'react';

export default function BarberBreakPage() {
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [breakDuration, setBreakDuration] = useState('15');
  const [isOnLeave, setIsOnLeave] = useState(false);
  const [leaveDate, setLeaveDate] = useState('');

  return (
    <div className="animate-fadeIn">
      <div className="page-header"><div><h1 className="page-title">Break & Leave</h1><p className="page-subtitle">Manage your availability</p></div></div>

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
          <button className={`btn ${isOnBreak ? 'btn-success' : 'btn-outline'}`} onClick={() => setIsOnBreak(!isOnBreak)}>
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
            <p style={{ color: 'var(--warning)', fontWeight: 600 }}>🔴 You&apos;re currently on break</p>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Customers in your queue have been notified. ETAs are updated.</p>
          </div>
        )}
      </div>

      {/* Leave */}
      <div className="card" style={{ padding: 'var(--space-6)' }}>
        <div className="flex items-center gap-3 mb-6">
          <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'rgba(255,118,117,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Calendar size={24} color="var(--danger)" />
          </div>
          <div>
            <h3>Leave Management</h3>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Mark yourself unavailable for a day</p>
          </div>
        </div>
        <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
          <label className="input-label">Leave Date</label>
          <input type="date" className="input" value={leaveDate} onChange={e => setLeaveDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
        </div>
        <div className="input-group" style={{ marginBottom: 'var(--space-4)' }}>
          <label className="input-label">Reason (optional)</label>
          <input className="input" placeholder="e.g., Personal leave" />
        </div>
        <button className="btn btn-danger" style={{ width: '100%' }}>Apply for Leave</button>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-3)', textAlign: 'center' }}>
          Customers with appointments on this date will be notified and offered rebooking options.
        </p>
      </div>
    </div>
  );
}
