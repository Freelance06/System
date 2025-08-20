import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  // Apply CSRF protection to state-changing requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
    const referer = request.headers.get('referer')
    const origin = request.headers.get('origin')
    
    if (!referer && !origin) {
      return NextResponse.json({ error: 'Missing origin header' }, { status: 403 })
    }
    
    const requestOrigin = origin || new URL(referer!).origin
    const expectedOrigin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    
    if (requestOrigin !== expectedOrigin) {
      return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
    }
  }
  
  // Add security headers
  const response = NextResponse.next()
  
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  
  return response
}

export const config = {
  matcher: [
    '/api/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}