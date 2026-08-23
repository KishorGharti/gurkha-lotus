import { NextResponse } from 'next/server'
import { checkRateLimit } from './lib/rateLimit.js';

const READ_LIMIT = { windowMs: 60 * 1000, max: 300 };
const WRITE_LIMIT = { windowMs: 60 * 1000, max: 60 }

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

export function middleware(request) {
  if (process.env.NODE_ENV !== 'production')
    return NextResponse.next();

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
