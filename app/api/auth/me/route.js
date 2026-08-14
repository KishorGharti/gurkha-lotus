import { NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth.js'
import { handleError } from '@/lib/errors.js'

export async function GET(request) {
  try {
    const user = requireAuth(request)
    return NextResponse.json({ success: true, userId: user.userId })
  } catch (err) {
    return handleError(err)
  }
}
