import Photo from '@/models/photo.models.js'
import { connectdb } from '@/lib/mongodb.js'

const photoOut = (p) => ({ slotId: p.slotId, url: p.url, name: p.name, cropX: p.cropX, cropY: p.cropY, zoom: p.zoom });

export async function getPhotosData() {
  await connectdb()
  const photos = await Photo.find()
  const data = {}
  photos.forEach(p => { data[p.slotId] = photoOut(p) })
  return data
}
