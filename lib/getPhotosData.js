import Photo from '@/models/photo.models.js'
import { connectdb } from '@/lib/mongodb.js'
import { getPhotoCache, setPhotoCache } from '@/lib/photoCache.js'

const photoOut = (p) => ({ slotId: p.slotId, url: p.url, name: p.name, cropX: p.cropX, cropY: p.cropY, zoom: p.zoom });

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
