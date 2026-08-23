'use client'

import { createContext, useContext, useEffect, useState } from 'react'

const ThemeCtx = createContext(null);

const INITIAL_THEME = 'dark';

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
