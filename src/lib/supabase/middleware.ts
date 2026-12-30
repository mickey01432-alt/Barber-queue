import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured } from './config';

type AppRole = 'customer' | 'shop_owner' | 'barber' | 'super_admin';

function getRoleHomePath(role: AppRole): string {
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

function isRoleAllowed(pathname: string, role: AppRole): boolean {
  if (pathname.startsWith('/admin')) {
    return role === 'super_admin';
  }
  if (pathname.startsWith('/shop')) {
    return role === 'shop_owner' || role === 'super_admin';
  }
  if (pathname.startsWith('/barber')) {
    return role === 'barber' || role === 'shop_owner' || role === 'super_admin';
  }
  if (pathname.startsWith('/customer')) {
    return role === 'customer' || role === 'super_admin';
  }
  return true;
}

function parseDevRole(cookieValue: string | undefined): AppRole | null {
  if (!cookieValue) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(cookieValue));
    const role = parsed?.role;
    if (
      role === 'customer' ||
      role === 'shop_owner' ||
      role === 'barber' ||
      role === 'super_admin'
    ) {
      return role;
    }
  } catch {
    // Malformed cookie
  }
  return null;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  // Skip Next internals and API routes
  if (pathname.startsWith('/api/') || pathname.startsWith('/_next/')) {
    return supabaseResponse;
  }

  const isPublicRoute =
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/about' ||
    pathname === '/contact' ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname === '/manifest.json' ||
    pathname.startsWith('/q/');

  const supabaseEnabled = isSupabaseConfigured();
  let userRole: AppRole | null = null;

  if (supabaseEnabled) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    try {
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      });

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        const role = profile?.role;
        if (
          role === 'customer' ||
          role === 'shop_owner' ||
          role === 'barber' ||
          role === 'super_admin'
        ) {
          userRole = role;
        } else {
          userRole = 'customer';
        }
      }
    } catch {
      // Treat auth lookup errors as unauthenticated — fail closed
      userRole = null;
    }
  } else if (process.env.NODE_ENV !== 'production') {
    // Allow unsigned preview cookie ONLY in local development when Supabase is not yet connected
    userRole = parseDevRole(request.cookies.get('meranumber_session')?.value);
  }

  // Redirect unauthenticated users away from protected routes
  if (!userRole && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  // Enforce role-based access control on protected routes
  if (userRole && !isPublicRoute && !isRoleAllowed(pathname, userRole)) {
    const url = request.nextUrl.clone();
    url.pathname = getRoleHomePath(userRole);
    url.search = '';
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from /login and /register
  if (userRole && (pathname === '/login' || pathname === '/register')) {
    const url = request.nextUrl.clone();
    url.pathname = getRoleHomePath(userRole);
    url.search = '';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
