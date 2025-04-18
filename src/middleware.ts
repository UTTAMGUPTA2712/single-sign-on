import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SessionManager } from '@/lib/session';

export async function middleware(request: NextRequest) {
  const session = await SessionManager.getSession();

  if (!session.isValid) {
    const url = new URL('/login', request.url);
    url.searchParams.set('redirectURL', request.url);
    return NextResponse.redirect(url);
  }

  // Refresh session duration on each request
  if (session.user?.user_id) {
    const rememberMe = request.cookies.get('remember_me')?.value === 'true';
    const duration = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 3;
    await SessionManager.refreshSession(session.user.user_id, duration);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    // Add other protected routes
  ]
};
