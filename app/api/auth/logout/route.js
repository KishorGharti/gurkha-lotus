import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { requireAuth } from '@/lib/auth.js'
import { handleError } from '@/lib/errors.js'

export async function POST(request) {
  try {
    requireAuth(request);
    cookies().delete('token');
    return NextResponse.json({ success: true, message: 'Logged out' })
  } catch (err) {
    return handleError(err)
  }
}
