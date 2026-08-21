import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;

  // Define public routes that don't need authentication
  const publicRoutes = ['/', '/login', '/register', '/q/'];
  const isPublicRoute = publicRoutes.some(route => 
    pathname === route || pathname.startsWith('/q/')
  );

  // Check if session exists in custom cookie
  const sessionCookie = request.cookies.get('meranumber_session')?.value;
  let hasValidSession = false;

  if (sessionCookie) {
    try {
      const parsed = JSON.parse(decodeURIComponent(sessionCookie));
      if (parsed && parsed.role) {
        hasValidSession = true;
      }
    } catch (e) {
      // Invalid cookie
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isSupabaseConfigured = supabaseUrl && 
    !supabaseUrl.includes('your_supabase') && 
    supabaseAnonKey && 
    !supabaseAnonKey.includes('your_supabase');

  if (isSupabaseConfigured) {
    try {
      const supabase = createServerClient(
        supabaseUrl,
        supabaseAnonKey,
        {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value }) =>
                request.cookies.set(name, value)
              );
              supabaseResponse = NextResponse.next({
                request,
              });
              cookiesToSet.forEach(({ name, value, options }) =>
                supabaseResponse.cookies.set(name, value, options)
              );
            },
          },
        }
      );

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        hasValidSession = true;
      }
    } catch (err) {
      // Fallback to local session
    }
  }

  // If user is trying to access protected routes without any session, redirect to login
  if (!hasValidSession && !isPublicRoute) {
    // Only redirect if it's not a static asset or API route
    if (!pathname.startsWith('/api/') && !pathname.startsWith('/_next/')) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
  }

  // If user is logged in and visits /login, redirect to their role home
  if (hasValidSession && (pathname === '/login' || pathname === '/register')) {
    if (sessionCookie) {
      try {
        const parsed = JSON.parse(decodeURIComponent(sessionCookie));
        const url = request.nextUrl.clone();
        if (parsed.role === 'shop_owner') url.pathname = '/shop/dashboard';
        else if (parsed.role === 'barber') url.pathname = '/barber/today';
        else if (parsed.role === 'super_admin') url.pathname = '/admin/dashboard';
        else url.pathname = '/customer/home';
        return NextResponse.redirect(url);
      } catch (e) {}
    }
  }

  return supabaseResponse;
}
