import './globals.css'
import Providers from './providers'
import { getPhotosData } from '@/lib/getPhotosData.js'
import { optimizedImageUrl, zoomedWidth } from '@/utils/cloudinaryUrl.js';

export const metadata = {
  title: 'Gurkha Lotus Boot Camp',
  description:
    'Gurkha Lotus Boot Camp — Premier military training institute. Elite programs for aspiring Gurkha soldiers including physical training, academic prep, and training hostel accommodation.',
  keywords: 'Gurkha training, military preparation, training hostel, army selection, physical training, Nepal',
  robots: { index: true, follow: true },
  referrer: 'strict-origin-when-cross-origin',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }) {
  const initialPhotos = await getPhotosData().catch(() => ({}));

  const heroPhoto = initialPhotos['hero-1'];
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
