import { cookies } from 'next/headers'
import jwt from 'jsonwebtoken'
import { ApiError } from './errors.js'

// Same check order/behavior as the old auth.middlerwares.js authMiddleware:
// cookie first, then a Bearer header, then jwt.verify.
export const requireAuth = (request) => {
  let token = cookies().get('token')?.value

  if (!token && request.headers.get('authorization')?.startsWith('Bearer ')) {
    token = request.headers.get('authorization').split(' ')[1]
  }

  if (!token) {
    throw new ApiError('Authentication token missing', 401)
  }

  try {
    return jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw new ApiError('Invalid or expired token', 401)
  }
}
