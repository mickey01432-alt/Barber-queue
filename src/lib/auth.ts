import { UserRole } from '@/types';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export interface AuthSession {
  role: UserRole;
  name: string;
  phone: string;
  email?: string;
  shopId?: string;
  barberId?: string;
}

const COOKIE_NAME = 'meranumber_session';

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return '/admin/dashboard';
    case 'shop_owner':
      return '/shop/dashboard';
    case 'barber':
      return '/barber/today';
    default:
      return '/customer/home';
  }
}

export function setAuthSession(session: AuthSession) {
  if (typeof window === 'undefined') return;
  // Never store unsigned role cookies when Supabase Auth is active or in production
  if (isSupabaseConfigured() || process.env.NODE_ENV === 'production') return;

  localStorage.setItem(COOKIE_NAME, JSON.stringify(session));
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(session))}; path=/; expires=${expires}; SameSite=Lax`;
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  if (isSupabaseConfigured() || process.env.NODE_ENV === 'production') return null;

  try {
    const local = localStorage.getItem(COOKIE_NAME);
    if (local) return JSON.parse(local);

    const cookies = document.cookie.split('; ');
    const cookie = cookies.find(row => row.startsWith(`${COOKIE_NAME}=`));
    if (cookie) {
      return JSON.parse(decodeURIComponent(cookie.split('=')[1]));
    }
  } catch (e) {
    console.error('Failed to parse dev auth session', e);
  }
  return null;
}

export function clearAuthSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(COOKIE_NAME);
  document.cookie = `${COOKIE_NAME}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
}

export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    await supabase.auth.signOut();
  }
  clearAuthSession();
}
