export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return false;
  if (
    url.includes('your_supabase') ||
    url.includes('your-project-ref') ||
    url.includes('placeholder')
  ) {
    return false;
  }
  if (
    anonKey.includes('your_supabase') ||
    anonKey.includes('your-anon-key') ||
    anonKey.includes('placeholder')
  ) {
    return false;
  }

  return /^https:\/\/.+\.supabase\.co/i.test(url) || url.startsWith('http://localhost') || url.startsWith('http://127.0.0.1');
}

export function getPublicAppUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'http://localhost:3000';
}
