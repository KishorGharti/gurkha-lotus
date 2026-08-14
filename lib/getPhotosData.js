import Photo from '@/models/photo.models.js'
import { connectdb } from '@/lib/mongodb.js'
import { getPhotoCache, setPhotoCache } from '@/lib/photoCache.js'

const photoOut = (p) => ({ slotId: p.slotId, url: p.url, name: p.name, cropX: p.cropX, cropY: p.cropY, zoom: p.zoom })

// Shared by app/api/photos/route.js and the root layout's server-side render
// (see RootLayout in app/layout.jsx) so the initial HTML already contains the
// real Cloudinary URLs — the browser can then start downloading the hero
// image straight from the first response, instead of waiting for the client
// bundle to hydrate and run a client-side fetch('/api/photos') first.
export async function getPhotosData() {
  let data = getPhotoCache()
  if (!data) {
    connectdb()
    const photos = await Photo.find()
    data = {}
    photos.forEach(p => { data[p.slotId] = photoOut(p) })
    setPhotoCache(data)
  }
  return data
}
