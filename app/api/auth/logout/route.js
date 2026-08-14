import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { requireAuth } from '@/lib/auth.js'
import { handleError } from '@/lib/errors.js'

export async function POST(request) {
  try {
    requireAuth(request)
    // No DB access on this route (just clears the cookie), matching the
    // original logout controller — connectdb() isn't needed here.
    cookies().delete('token')
    return NextResponse.json({ success: true, message: 'Logged out' })
  } catch (err) {
    return handleError(err)
  }
}
