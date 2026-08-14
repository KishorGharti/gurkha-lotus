/** @type {import('next').NextConfig} */

// Same CSP the Vite app served via index.html's <meta http-equiv="Content-Security-Policy">
// and via vite.config.js's dev-server headers, plus the standard security headers helmet()
// applied with its defaults in the old Express app.js.
// Next's dev-mode client bundle (React Fast Refresh) relies on eval(), so 'unsafe-eval'
// has to be allowed outside production or the whole app fails to hydrate in `next dev`.
const CSP =
  process.env.NODE_ENV === 'production'
    ? "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self'; frame-src https://www.google.com https://maps.google.com;"
    : "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self'; frame-src https://www.google.com https://maps.google.com;"

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'X-Download-Options', value: 'noopen' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
]

const nextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }]
  },
  experimental: {
    serverComponentsExternalPackages: ['bcrypt', 'mongoose'],
    instrumentationHook: true,
  },
}

export default nextConfig
