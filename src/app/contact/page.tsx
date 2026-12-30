import Link from 'next/link';
import { ArrowLeft, Mail, Clock, ShieldCheck } from 'lucide-react';

export default function ContactPage() {
  return (
    <main style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--space-10) var(--space-6)' }}>
      <Link href="/" className="btn btn-ghost btn-sm" style={{ marginBottom: 'var(--space-6)', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-3)' }}>
        Contact &amp; Support
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)' }}>
        Questions about onboarding your barber shop or using Mera Number? Reach out below.
      </p>

      <div className="grid grid-2" id="support" style={{ gap: 'var(--space-4)' }}>
        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <Mail size={22} color="var(--primary-light)" style={{ marginBottom: 'var(--space-3)' }} />
          <h3 style={{ marginBottom: 'var(--space-2)' }}>Email Support</h3>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-3)' }}>
            For shop onboarding, account help, or bug reports.
          </p>
          <a href="mailto:support@meranumber.com" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>
            support@meranumber.com
          </a>
        </div>

        <div className="card" style={{ padding: 'var(--space-6)' }}>
          <Clock size={22} color="var(--success)" style={{ marginBottom: 'var(--space-3)' }} />
          <h3 style={{ marginBottom: 'var(--space-2)' }}>Support Hours</h3>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
            Monday – Saturday<br />
            10:00 AM – 7:00 PM IST
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: 'var(--space-6)', marginTop: 'var(--space-4)' }}>
        <div className="flex items-center gap-2" style={{ marginBottom: 'var(--space-2)' }}>
          <ShieldCheck size={18} color="var(--secondary-light)" />
          <h3>Shop Owners</h3>
        </div>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
          Want to list your barber shop on Mera Number? Create a shop owner account and get started.
        </p>
        <Link href="/register?role=shop_owner" className="btn btn-primary btn-sm">
          Register Your Shop
        </Link>
      </div>
    </main>
  );
}
