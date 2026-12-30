import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function TermsPage() {
  return (
    <main style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--space-10) var(--space-6)' }}>
      <Link href="/" className="btn btn-ghost btn-sm" style={{ marginBottom: 'var(--space-6)', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
        Terms of Service
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
        Last updated: December 2026
      </p>

      <div className="card" style={{ padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', lineHeight: 1.7 }}>
        <section>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>1. Service Description</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Mera Number provides digital queue tokens, estimated wait times, and appointment scheduling tools connecting customers with independent barber shops.
          </p>
        </section>

        <section>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>2. Estimated Wait Times</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Wait times and ETAs are live estimates based on service durations and queue activity. Actual service times may vary depending on walk-ins, barber breaks, or service complexity.
          </p>
        </section>

        <section>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>3. Payments &amp; Cancellations</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Services are paid directly at the barber shop unless otherwise stated. Please cancel your token or appointment promptly if you can no longer attend.
          </p>
        </section>

        <section>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>4. Acceptable Use</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Users must provide accurate contact information and refrain from creating spam bookings or attempting unauthorized access to other accounts or shop data.
          </p>
        </section>
      </div>
    </main>
  );
}
