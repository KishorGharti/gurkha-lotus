import mongoose from 'mongoose'

// A plain module-level guard isn't enough here: in `next dev`, different
// routes (a page, /api/photos, /api/services, ...) can each get compiled as
// their own module instance, so a `let` in this file would reset to false
// per route and every one of them would open its own real connection to
// Atlas — each paying a multi-second handshake, repeatedly, as dev mode
// recompiles routes during normal editing. Caching the connection promise on
// `global` instead means every route, however it got compiled, shares the
// exact same connection (or the same in-flight connect() promise).
const cached = (global.__mongooseConnection ??= { promise: null })

export const connectdb = () => {
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.URL)
      .then((m) => {
        console.log('Connected!')
        return m
      })
      .catch((err) => {
        // Clear the cached promise on failure, otherwise a single transient
        // connect error (laptop asleep, Atlas hiccup, IP not yet allowlisted)
        // is memoised as a permanently rejected promise and *every* later
        // request reuses it — the app then serves stale/empty data until the
        // process restarts. Dropping it lets the next request retry.
        cached.promise = null
        throw err
      })
  }
  return cached.promise
}
