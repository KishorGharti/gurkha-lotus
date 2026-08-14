const sanitizeValue = (value) => {
  if (Array.isArray(value)) {
    value.forEach(sanitizeValue)
    return value
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key]
        continue
      }
      sanitizeValue(value[key])
    }
  }
  return value
}

// The old sanitize.middleware.js ran as global Express middleware over
// req.body/req.params/req.query. Route Handlers have no such middleware
// chain, so each handler calls this directly on its parsed body/params/query.
export const sanitizeInput = (value) => sanitizeValue(value)
