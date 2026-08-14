import './globals.css'
import Providers from './providers'
import { getPhotosData } from '@/lib/getPhotosData.js'
import { optimizedImageUrl, zoomedWidth } from '@/utils/cloudinaryUrl.js'

// Same <head> content as the old index.html (title/meta description/keywords/
// robots/referrer). The CSP + other security headers that used to live in
// index.html's <meta http-equiv> and vite.config.js's dev headers now live in
// next.config.js's headers() instead, so they aren't duplicated here.
export const metadata = {
  title: 'Gurkha Lotus Boot Camp',
  description:
    'Gurkha Lotus Boot Camp — Premier military training institute. Elite programs for aspiring Gurkha soldiers including physical training, academic prep, and training hostel accommodation.',
  keywords: 'Gurkha training, military preparation, training hostel, army selection, physical training, Nepal',
  robots: { index: true, follow: true },
  referrer: 'strict-origin-when-cross-origin',
}

// Without this, Next would prerender the root layout (and therefore every
// route under it) once at build time, baking in whatever getPhotosData()
// returned then — admin uploads afterward would never show up in the
// server-rendered HTML. Same reasoning as the force-dynamic on
// app/api/photos/route.js, just applied one level up.
export const dynamic = 'force-dynamic'

export default async function RootLayout({ children }) {
  // Fetched here (server-side) so the initial HTML already has the real
  // Cloudinary URLs baked in — the browser can start the hero image download
  // immediately, rather than waiting for the client bundle to hydrate and run
  // a client-side fetch('/api/photos') before it even knows the image URL.
  // Cheap on every route: getPhotosData() hits the in-memory cache after the
  // first request, not the database. Falls back to {} on failure (e.g. a
  // transient DB hiccup) so one bad request doesn't take down every route on
  // the site — the client-side refresh() in PhotosContext will recover it.
  const initialPhotos = await getPhotosData().catch(() => ({}))

  // The homepage's first hero slide is the page's largest above-the-fold
  // image (LCP element). Preconnecting to Cloudinary lets the browser open
  // the TLS connection while it's still parsing the rest of <head>, and
  // preloading the exact derived URL lets it start that request immediately
  // — both before the hero <img> tag is even reached client-side.
  const heroPhoto = initialPhotos['hero-1']
  const heroPreloadUrl = heroPhoto
    ? optimizedImageUrl(heroPhoto.url, { width: zoomedWidth(1920, heroPhoto.zoom) })
    : null

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
        {heroPreloadUrl && (
          <link rel="preload" as="image" href={heroPreloadUrl} fetchPriority="high" />
        )}
      </head>
      <body>
        <Providers initialPhotos={initialPhotos}>{children}</Providers>
      </body>
    </html>
  )
}
