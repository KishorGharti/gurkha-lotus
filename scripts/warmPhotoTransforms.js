import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'

// This is a standalone maintenance script run via `npm run warm-photos`, not
// part of the Next.js app itself, so it isn't auto-loaded with .env.local the
// way `next dev`/`next start` load it — load it explicitly here.
const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const { warmEagerTransform, buildEagerTransforms, SLOT_BASE_WIDTH } = await import('../lib/cloudinary.js')
const { default: Photo } = await import('../models/photo.models.js')

async function run() {
  await mongoose.connect(process.env.URL)
  const photos = await Photo.find()

  for (const photo of photos) {
    const baseWidth = SLOT_BASE_WIDTH[photo.slotId]
    if (!baseWidth) continue
    try {
      await warmEagerTransform(photo.publicId, buildEagerTransforms(baseWidth, photo.zoom))
      console.log(`Queued eager transforms for ${photo.slotId} (zoom ${photo.zoom}) (${photo.publicId})`)
    } catch (err) {
      console.error(`Failed for ${photo.slotId} (${photo.publicId}):`, err.message)
    }
  }

  await mongoose.disconnect()
}

run()
