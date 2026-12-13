import { NextResponse } from 'next/server'
import Photo from '@/models/photo.models.js'
import {
  uploadToCloudinary, deleteFromCloudinary, warmEagerTransform, buildEagerTransforms, SLOT_BASE_WIDTH,
} from '@/lib/cloudinary.js'
import { connectdb } from '@/lib/mongodb.js'
import { requireAuth } from '@/lib/auth.js'
import { validateImageFile } from '@/lib/validateUpload.js'
import { handleError } from '@/lib/errors.js'

const VALID_SLOTS = ['hero-1', 'hero-2', 'hero-3', 'hero-4', 'about', 'logo', 'congrats']

const clampNum = (v, min, max, fallback) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

const photoOut = (p) => ({ slotId: p.slotId, url: p.url, name: p.name, cropX: p.cropX, cropY: p.cropY, zoom: p.zoom })

export async function POST(request, props) {
  const params = await props.params;
  try {
    connectdb()
    await requireAuth(request)

    const { slotId } = params
    if (!VALID_SLOTS.includes(slotId)) {
      return NextResponse.json({ success: false, message: 'Invalid slot ID' }, { status: 400 })
    }

    const form = await request.formData()
    const file = form.get('image');

    if (!(file instanceof File) || file.size === 0) {
      if (form.get('cropX') === null) {
        return NextResponse.json({ success: false, message: 'No image file provided' }, { status: 400 })
      }
      const zoom = clampNum(form.get('zoom'), 1, 3, 1)
      const photo = await Photo.findOneAndUpdate(
        { slotId },
        {
          cropX: clampNum(form.get('cropX'), 0, 100, 50),
          cropY: clampNum(form.get('cropY'), 0, 100, 50),
          zoom,
        },
        { returnDocument: 'after' }
      )
      if (!photo) return NextResponse.json({ success: false, message: 'Photo not found' }, { status: 404 })
      const baseWidth = SLOT_BASE_WIDTH[slotId]
      if (baseWidth) warmEagerTransform(photo.publicId, buildEagerTransforms(baseWidth, zoom)).catch(() => {})
      return NextResponse.json({ success: true, data: photoOut(photo) })
    }

    validateImageFile(file)

    const existing = await Photo.findOne({ slotId })
    if (existing?.publicId) await deleteFromCloudinary(existing.publicId).catch(() => {})

    const baseWidth = SLOT_BASE_WIDTH[slotId]
    const buffer = Buffer.from(await file.arrayBuffer())
    const result = await uploadToCloudinary(buffer, 'gurkha-lotus/photos', baseWidth ? buildEagerTransforms(baseWidth, 1) : undefined)

    const photo = await Photo.findOneAndUpdate(
      { slotId },
      { url: result.secure_url, publicId: result.public_id, name: file.name, cropX: 50, cropY: 50, zoom: 1 },
      { upsert: true, returnDocument: 'after' }
    )

    return NextResponse.json({ success: true, data: photoOut(photo) })
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(request, props) {
  const params = await props.params;
  try {
    connectdb()
    await requireAuth(request)

    const { slotId } = params
    if (!VALID_SLOTS.includes(slotId)) {
      return NextResponse.json({ success: false, message: 'Invalid slot ID' }, { status: 400 })
    }
    const photo = await Photo.findOneAndDelete({ slotId })
    if (!photo) return NextResponse.json({ success: false, message: 'Photo not found' }, { status: 404 })
    if (photo.publicId) await deleteFromCloudinary(photo.publicId).catch(() => {})
    return NextResponse.json({ success: true, message: 'Photo removed' })
  } catch (err) {
    return handleError(err)
  }
}
