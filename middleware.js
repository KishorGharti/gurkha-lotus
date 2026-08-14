import { NextResponse } from 'next/server'
import { checkRateLimit } from './lib/rateLimit.js'

// Replaces the single `app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }))`
// the old app.js applied to every route. That one budget was the cause of the
// "Too many requests" lockouts while working in the admin panel:
//
//  * Reads and writes shared it. Loading the site or an admin list view fires
//    several GETs (/api/photos — with up to two retries — /api/services,
//    /api/team, /api/auth/me), so ordinary browsing burned the same 200 that
//    the actual saves needed.
//  * The window was 15 minutes, so once it was gone, it was gone for a quarter
//    of an hour.
//  * Everyone behind one IP shares a bucket, and locally the IP resolves to
//    'unknown' — so every tab and every device counted as one user.
//
// Now reads and writes get separate budgets on a one-minute window: bursty
// page loads can't starve saves, and any limit that does trip clears in ~60s
// instead of 15 minutes. The per-route login limiter in
// app/api/auth/login/route.js is unchanged — brute-force protection there
// *should* stay slow to recover.
const READ_LIMIT = { windowMs: 60 * 1000, max: 300 }
const WRITE_LIMIT = { windowMs: 60 * 1000, max: 60 }

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

export function middleware(request) {
  // A dev server means one developer hammering their own machine with hot
  // reloads; rate limiting there only ever blocks the person doing the work.
  if (process.env.NODE_ENV !== 'production') return NextResponse.next()

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'

  const isRead = READ_METHODS.has(request.method)
  const { allowed, retryAfter } = checkRateLimit(
    `${isRead ? 'read' : 'write'}:${ip}`,
    isRead ? READ_LIMIT : WRITE_LIMIT
  )

  if (!allowed) {
    return NextResponse.json(
      { success: false, message: `Too many requests. Please try again in ${retryAfter} second${retryAfter === 1 ? '' : 's'}.` },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
