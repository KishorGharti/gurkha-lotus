import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import Admin from '@/models/admin.models.js'
import { connectdb } from '@/lib/mongodb.js'
import { sanitizeInput } from '@/lib/sanitize.js'
import { checkRateLimit } from '@/lib/rateLimit.js'
import { handleError } from '@/lib/errors.js'

// Same cookie options as auth.controllers.js's COOKIE_OPTS, except maxAge is in
// seconds here (next/headers cookies().set expects seconds, Express's res.cookie
// expected milliseconds) — both work out to a 2 hour expiry.
const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 2 * 60 * 60,
}

// Same 10-attempts-per-15-minutes limiter as auth.routes.js's loginLimiter.
const LOGIN_LIMIT = { windowMs: 15 * 60 * 1000, max: 10 }

export async function POST(request) {
  try {
    connectdb()

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const { allowed } = checkRateLimit(`login:${ip}`, LOGIN_LIMIT)
    if (!allowed) {
      return NextResponse.json(
        { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
        { status: 429 }
      )
    }

    const { username, password } = sanitizeInput(await request.json())
    if (!username?.trim() || !password) {
      return NextResponse.json({ success: false, message: 'Username and password are required' }, { status: 400 })
    }

    const admin = await Admin.findOne({ username: username.trim() })
    if (!admin) {
      return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 })
    }

    const valid = await bcrypt.compare(password, admin.password)
    if (!valid) {
      return NextResponse.json({ success: false, message: 'Invalid credentials' }, { status: 401 })
    }

    const token = jwt.sign({ userId: admin._id }, process.env.JWT_SECRET, { expiresIn: '2h' })
    cookies().set('token', token, COOKIE_OPTS)

    return NextResponse.json({ success: true, message: 'Login successful' })
  } catch (err) {
    return handleError(err)
  }
}
