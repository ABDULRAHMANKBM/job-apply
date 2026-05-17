import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_SESSION_COOKIE } from './lib/auth';

const PUBLIC_PAGE_PREFIXES = ['/login'];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PAGE_PREFIXES.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    const existingSession = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (existingSession && existingSession === process.env.ADMIN_TOKEN) {
      return NextResponse.redirect(new URL('/', req.url));
    }
    return NextResponse.next();
  }

  const session = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!session || session !== process.env.ADMIN_TOKEN) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)']
};
