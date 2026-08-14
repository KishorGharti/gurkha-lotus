const BASE = '/api'

async function request(path, { method = 'GET', body } = {}) {
  const isFormData = body instanceof FormData
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    // The admin panel must never read a cached response: after saving a
    // service or team member, a refresh was coming back from the browser's
    // HTTP cache and showing the pre-edit list.
    cache: 'no-store',
    headers: isFormData || !body ? {} : { 'Content-Type': 'application/json' },
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    throw Object.assign(new Error(`Server returned an unexpected response (status ${res.status}).`), { status: res.status })
  }
  if (!res.ok) throw Object.assign(new Error(data.message || 'Request failed'), { status: res.status })
  return data
}

export const api = {
  get:    (path)        => request(path),
  post:   (path, body)  => request(path, { method: 'POST',   body }),
  put:    (path, body)  => request(path, { method: 'PUT',    body }),
  del:    (path)        => request(path, { method: 'DELETE' }),
}
