'use client'

import { useEffect, useState } from 'react'
import { usePhotos } from '@/context/PhotosContext'
import { optimizedImageUrl } from '@/utils/cloudinaryUrl'
import styles from './CongratsPopup.module.css'

const OPEN_DELAY_MS = 600
const AUTO_CLOSE_MS = 60 * 1000

export default function CongratsPopup() {
  const { photos } = usePhotos()
  const photoUrl = photos?.congrats?.url
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!photoUrl) return
    const openTimer = setTimeout(() => setVisible(true), OPEN_DELAY_MS)
    return () => clearTimeout(openTimer)
  }, [photoUrl])

  useEffect(() => {
    if (!visible) return
    const closeTimer = setTimeout(() => setVisible(false), AUTO_CLOSE_MS)
    return () => clearTimeout(closeTimer)
  }, [visible])

  useEffect(() => {
    if (!visible) return
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') setVisible(false) }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [visible])

  if (!photoUrl || !visible) return null

  return (
    <div
      className={styles.overlay}
      onClick={() => setVisible(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Announcement"
    >
      <div className={styles.box} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={() => setVisible(false)} aria-label="Close announcement">
          ✕
        </button>
        <img src={optimizedImageUrl(photoUrl, { width: 1000 })} alt="" className={styles.image} />
      </div>
    </div>
  )
}
