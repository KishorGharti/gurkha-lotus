'use client'

import { createContext, useContext, useEffect, useState } from 'react'

const AdminAuthCtx = createContext(null)

export function AdminAuthProvider({ children }) {
  // Same hydration hazard as PhotosContext's cache read: sessionStorage isn't
  // available during Next.js's server render pass, but the client's first
  // (hydration) render already has it — reading it directly in the initializer
  // would make the client render "authed" while the server rendered "not
  // authed", a hydration mismatch. Both sides start false; `ready` tells
  // consumers (see AdminLayout) once the real value has been resolved
  // client-side, so they don't act on the placeholder `false` as if it were
  // final (e.g. redirecting an already-logged-in admin back to /login).
  const [isAuth, setIsAuth] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setIsAuth(sessionStorage.getItem('gl_admin_session') === '1')
    setReady(true)
  }, [])

  const login = async (username, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        sessionStorage.setItem('gl_admin_session', '1')
        setIsAuth(true)
        return { success: true }
      }
      return { success: false, message: data.message || 'Invalid credentials' }
    } catch {
      return { success: false, message: 'Cannot connect to server. Is the backend running?' }
    }
  }

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
    sessionStorage.removeItem('gl_admin_session')
    setIsAuth(false)
  }

  return (
    <AdminAuthCtx.Provider value={{ isAuth, ready, login, logout }}>
      {children}
    </AdminAuthCtx.Provider>
  )
}

export const useAdminAuth = () => useContext(AdminAuthCtx)
