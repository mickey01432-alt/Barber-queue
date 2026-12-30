import Link from 'next/link';
import { Scissors, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-6)',
      }}
    >
      <div className="card card-solid text-center" style={{ maxWidth: 460, width: '100%', padding: 'var(--space-8)' }}>
        <div className="header-logo-icon" style={{ margin: '0 auto var(--space-4)', width: 52, height: 52 }}>
          <Scissors size={24} />
        </div>
        <h1 style={{ fontSize: 'var(--text-4xl)', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
          404
        </h1>
        <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-2)' }}>
          Page not found
        </h2>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-6)' }}>
          The page or shop link you are looking for doesn&apos;t exist or may have moved.
        </p>
        <Link href="/" className="btn btn-primary">
          <Home size={16} /> Back to Home
        </Link>
      </div>
    </main>
  );
}
