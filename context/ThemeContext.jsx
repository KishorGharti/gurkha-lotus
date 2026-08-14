'use client'

import { createContext, useContext, useEffect, useState } from 'react'

const ThemeCtx = createContext(null)

// Next.js renders Client Components on the server too, where `localStorage`/
// `window` don't exist. React requires the client's first render (hydration)
// to produce the same output as the server's, so the initial state must be a
// fixed value here rather than read from localStorage/matchMedia — otherwise
// the client's first render would already resolve the real theme while the
// server always rendered 'dark', causing a hydration mismatch. The real theme
// is applied in the effect below, once mounted (client-only, post-hydration).
const INITIAL_THEME = 'dark'

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(INITIAL_THEME)

  useEffect(() => {
    const saved = localStorage.getItem('gl_theme')
    const resolved =
      saved === 'dark' || saved === 'light'
        ? saved
        : window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
    setTheme(resolved)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('gl_theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeCtx.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeCtx.Provider>
  )
}

export const useTheme = () => useContext(ThemeCtx)
