import { UserRole, Profile } from '@/types';

export interface AuthSession {
  role: UserRole;
  name: string;
  phone: string;
  email?: string;
  shopId?: string;
  barberId?: string;
}

const COOKIE_NAME = 'meranumber_session';

export function setAuthSession(session: AuthSession) {
  if (typeof window === 'undefined') return;
  
  // Store in localStorage for fast client reads
  localStorage.setItem(COOKIE_NAME, JSON.stringify(session));
  
  // Store in cookie for Next.js middleware & SSR (expires in 7 days)
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(session))}; path=/; expires=${expires}; SameSite=Lax`;
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;

  try {
    const local = localStorage.getItem(COOKIE_NAME);
    if (local) return JSON.parse(local);

    // Fallback to cookie
    const cookies = document.cookie.split('; ');
    const cookie = cookies.find(row => row.startsWith(`${COOKIE_NAME}=`));
    if (cookie) {
      return JSON.parse(decodeURIComponent(cookie.split('=')[1]));
    }
  } catch (e) {
    console.error('Failed to parse auth session', e);
  }
  return null;
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(COOKIE_NAME);
  document.cookie = `${COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
}
