import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--space-10) var(--space-6)' }}>
      <Link href="/" className="btn btn-ghost btn-sm" style={{ marginBottom: 'var(--space-6)', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
        Privacy Policy
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
        Last updated: December 2026
      </p>

      <div className="card" style={{ padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', lineHeight: 1.7 }}>
        <section>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>1. Information We Collect</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            We collect basic contact details you provide when booking or creating an account, including your name, phone number, email address, and booking history with participating barber shops.
          </p>
        </section>

        <section>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>2. How We Use Information</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Your information is used strictly to manage queue tokens, calculate estimated wait times, display bookings to the shop you selected, and maintain your account. We do not sell personal information to third parties.
          </p>
        </section>

        <section>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>3. Data Security &amp; Access</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            Data is stored securely with row-level access controls so customers, barbers, and shop owners can only access records relevant to their account or shop.
          </p>
        </section>

        <section>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>4. Contact</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            To request deletion of your account or data, email{' '}
            <a href="mailto:support@meranumber.com" style={{ color: 'var(--primary-light)' }}>
              support@meranumber.com
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}
