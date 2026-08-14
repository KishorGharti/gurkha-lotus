import { NextResponse } from 'next/server'
import { OVERSIZE_MESSAGE } from './uploadLimits.js'

export class ApiError extends Error {
  constructor(message, status = 500) {
    super(message)
    this.status = status
  }
}

// Cloudinary rejects an oversized upload with a raw byte-count message —
// "File size too large. Got 12903198. Maximum is 10485760." — which used to be
// passed straight through to the admin toast. Rewrite it (and Cloudinary's
// other size wording) into the same human-readable limit the client-side check
// and the upload hint quote.
const OVERSIZE_PATTERN = /file size too large|maximum is \d+|too large to process/i

const friendly = (err) => {
  const message = err?.message || ''
  if (OVERSIZE_PATTERN.test(message)) return { message: OVERSIZE_MESSAGE, status: 400 }
  return { message: message || 'Something went wrong', status: err?.status || err?.http_code || 500 }
}

// Same JSON shape/status codes as the old error.middlewares.js errorMiddleware.
export const handleError = (err) => {
  const { message, status } = friendly(err)
  return NextResponse.json({ success: false, message }, { status })
}
