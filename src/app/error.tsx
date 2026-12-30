'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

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
        <AlertTriangle size={44} color="var(--danger)" style={{ margin: '0 auto var(--space-4)' }} />
        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
          Something went wrong
        </h1>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 'var(--space-6)' }}>
          An unexpected error occurred. You can retry the page or return home.
        </p>
        <div className="flex gap-3 justify-center">
          <button type="button" className="btn btn-primary" onClick={reset}>
            <RefreshCw size={16} /> Try Again
          </button>
          <Link href="/" className="btn btn-outline">
            <Home size={16} /> Home
          </Link>
        </div>
      </div>
    </main>
  );
}
