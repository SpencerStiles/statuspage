import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Protect all /admin routes except /admin/login itself
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // Allow the login page through unconditionally to avoid redirect loops
    if (request.nextUrl.pathname === '/admin/login') {
      return NextResponse.next();
    }

    const token = request.cookies.get('admin_token')?.value;
    const validToken = process.env.ADMIN_SECRET;

    // If no secret is configured, allow access in dev mode without config
    if (!validToken) {
      return NextResponse.next();
    }

    if (token !== validToken) {
      // Redirect to login, preserving intended destination
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('from', request.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
