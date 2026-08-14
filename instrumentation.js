// Runs once when the Next.js server starts — the equivalent of the
// `validateEnv()` call that used to run at the top of server.js.
//
// The DB connection itself (`connectdb()`) is intentionally NOT called here:
// bundling `mongoose` into instrumentation.js trips up Next's dev/edge
// compiler (it tries to statically bundle mongodb's optional native
// submodules, e.g. client-side-encryption, which reference Node core modules
// unavailable in that bundle target). Route Handlers don't have this problem
// (mongoose is externalized there via next.config.js's
// serverComponentsExternalPackages), so connectdb() is called lazily from
// each route handler instead — mongoose still buffers queries until the
// connection is ready, so this is functionally the same "connect once, reuse
// everywhere" behavior server.js had.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return

  const { validateEnv } = await import('./lib/validateEnv.js')
  validateEnv()
}
