'use client'

import { AdminAuthProvider } from '@/context/AdminAuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { PhotosProvider } from '@/context/PhotosContext'

// Same provider nesting as the old App.jsx (minus BrowserRouter/Routes,
// which Next's file-based router replaces).
export default function Providers({ children, initialPhotos }) {
  return (
    <ThemeProvider>
      <PhotosProvider initialPhotos={initialPhotos}>
        <AdminAuthProvider>
          {children}
        </AdminAuthProvider>
      </PhotosProvider>
    </ThemeProvider>
  )
}
