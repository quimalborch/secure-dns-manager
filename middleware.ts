import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const authCookie = request.cookies.get('auth')

  // If there's no auth cookie and the request is not for the login page, redirect to home
  if (!authCookie && !request.nextUrl.pathname.startsWith('/api/login')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*', '/dashboard']
}

