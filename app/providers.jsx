'use client'

import { AdminAuthProvider } from '@/context/AdminAuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { PhotosProvider } from '@/context/PhotosContext';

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
