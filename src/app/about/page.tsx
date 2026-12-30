import Link from 'next/link';
import { Scissors, ArrowLeft } from 'lucide-react';

export default function AboutPage() {
  return (
    <main style={{ maxWidth: 800, margin: '0 auto', padding: 'var(--space-10) var(--space-6)' }}>
      <Link href="/" className="btn btn-ghost btn-sm" style={{ marginBottom: 'var(--space-6)', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="flex items-center gap-3" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="header-logo-icon"><Scissors size={20} /></div>
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800 }}>About Mera Number</h1>
      </div>

      <div className="card" style={{ padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', lineHeight: 1.7 }}>
        <p>
          <strong>Mera Number</strong> is a just-in-time queue and appointment platform built for modern barber shops and their customers.
        </p>
        <p style={{ color: 'var(--text-secondary)' }}>
          Instead of waiting in crowded chairs, customers can discover nearby shops, pick their preferred barber, join a live queue (even without installing an app via QR code), and track their real-time estimated wait before leaving home.
        </p>
        <p style={{ color: 'var(--text-secondary)' }}>
          For shop owners and barbers, Mera Number brings walk-ins, QR scans, and scheduled appointments into one unified live queue dashboard so chairs stay productive and customers stay informed.
        </p>
      </div>
    </main>
  );
}
