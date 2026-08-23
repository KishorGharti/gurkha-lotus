const hits = new Map();

const PRUNE_EVERY_MS = 60 * 1000;
let lastPrune = 0

const prune = (now) => {
  if (now - lastPrune < PRUNE_EVERY_MS) return
  lastPrune = now
  for (const [key, entry] of hits) {
    if (now > entry.resetAt) hits.delete(key)
  }
}

export const checkRateLimit = (key, { windowMs, max }) => {
  const now = Date.now()
  prune(now)
  const entry = hits.get(key)

  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfter: 0 }
  }

  entry.count += 1
  if (entry.count > max) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) }
  }
  return { allowed: true, retryAfter: 0 }
}
