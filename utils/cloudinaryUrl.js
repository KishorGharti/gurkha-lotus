const UPLOAD_MARKER = '/image/upload/'

export function zoomedWidth(baseWidth, zoom = 1) {
  const capped = Math.min(baseWidth * (zoom || 1), baseWidth * 1.6)
  return Math.ceil(capped / 100) * 100
}

export function optimizedImageUrl(url, { width } = {}) {
  if (!url || !url.includes(UPLOAD_MARKER)) return url
  // 'q_auto:eco' must match the quality used when warming eager transforms
  // (see buildEagerTransforms in lib/cloudinary.js) — a mismatch here would
  // mean every request misses the pre-warmed derived asset and pays
  // Cloudinary's on-the-fly transform cost again (the original slow-load bug).
  const transform = ['f_auto', 'q_auto:eco', 'dpr_auto', width ? `w_${width}` : null].filter(Boolean).join(',')
  return url.replace(UPLOAD_MARKER, `${UPLOAD_MARKER}${transform}/`)
}

export function placeholderImageUrl(url) {
  if (!url || !url.includes(UPLOAD_MARKER)) return url
  return url.replace(UPLOAD_MARKER, `${UPLOAD_MARKER}f_auto,q_1,e_blur:2000,w_40/`)
}
