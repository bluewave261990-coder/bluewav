import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

const PROTECTED_SEGMENTS = ['/admin', '/student', '/faculty-portal', '/parent', '/client'];

function isProtectedPath(pathname: string): boolean {
  const withoutLocale = pathname.replace(/^\/(en|hi)(?=\/|$)/, '') || '/';
  return PROTECTED_SEGMENTS.some(
    (seg) => withoutLocale === seg || withoutLocale.startsWith(`${seg}/`)
  );
}

export async function proxy(request: NextRequest) {
  const response = intlMiddleware(request);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let hasUser = false;

  if (url && key && url.startsWith('http')) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    hasUser = Boolean(user);
  }

  if (url && key && !hasUser && isProtectedPath(request.nextUrl.pathname)) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export default proxy;

export const config = {
  matcher: ['/', '/(en|hi)/:path*', '/((?!api|auth|_next|_vercel|icons|manifest\\.json|sw\\.js|.*\\..*).*)'],
};
