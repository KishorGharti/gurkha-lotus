import { NextResponse } from 'next/server'
import { OVERSIZE_MESSAGE } from './uploadLimits.js'

export class ApiError extends Error {
  constructor(message, status = 500) {
    super(message)
    this.status = status
  }
}

const OVERSIZE_PATTERN = /file size too large|maximum is \d+|too large to process/i;

const friendly = (err) => {
  const message = err?.message || ''
  if (OVERSIZE_PATTERN.test(message)) return { message: OVERSIZE_MESSAGE, status: 400 }
  return { message: message || 'Something went wrong', status: err?.status || err?.http_code || 500 }
};

export const handleError = (err) => {
  const { message, status } = friendly(err)
  return NextResponse.json({ success: false, message }, { status })
};
