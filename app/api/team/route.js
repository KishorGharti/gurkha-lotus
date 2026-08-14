import { NextResponse } from 'next/server'
import TeamMember from '@/models/team.models.js'
import { uploadToCloudinary } from '@/lib/cloudinary.js'
import { connectdb } from '@/lib/mongodb.js'
import { requireAuth } from '@/lib/auth.js'
import { sanitizeInput } from '@/lib/sanitize.js'
import { validateImageFile } from '@/lib/validateUpload.js'
import { handleError } from '@/lib/errors.js'

const getInitials = (name) =>
  name.split(' ').filter(w => /^[A-Za-z]/.test(w)).slice(0, 3).map(w => w[0].toUpperCase()).join('')

const clampNum = (v, min, max, fallback) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

// This GET takes no params or cookies, so `next build` would otherwise treat it
// as static and bake a build-time snapshot of the team into the output — every
// request then replayed that snapshot and admin edits never appeared. Same
// force-dynamic as app/api/photos/route.js.
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectdb()
    const team = await TeamMember.find().sort({ order: 1, createdAt: 1 })
    return NextResponse.json(
      { success: true, data: team },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err) {
    return handleError(err)
  }
}

export async function POST(request) {
  try {
    connectdb()
    requireAuth(request)

    const form = await request.formData()
    const fields = sanitizeInput({
      name: form.get('name'),
      role: form.get('role'),
      phone: form.get('phone'),
      facebook: form.get('facebook'),
      accentColor: form.get('accentColor'),
      cropX: form.get('cropX'),
      cropY: form.get('cropY'),
      zoom: form.get('zoom'),
    })
    const { name, role, phone, facebook, accentColor, cropX, cropY, zoom } = fields
    if (!name?.trim() || !role?.trim()) {
      return NextResponse.json({ success: false, message: 'Name and role are required' }, { status: 400 })
    }

    const file = form.get('photo')
    let photoUrl = null, photoPublicId = null
    if (file instanceof File && file.size > 0) {
      validateImageFile(file)
      const buffer = Buffer.from(await file.arrayBuffer())
      const result = await uploadToCloudinary(buffer, 'gurkha-lotus/team')
      photoUrl = result.secure_url
      photoPublicId = result.public_id
    }

    const member = await TeamMember.create({
      name:         name.trim().slice(0, 80),
      role:         role.trim().slice(0, 60),
      phone:        (phone || '').trim().slice(0, 30),
      facebook:     (facebook || '').trim().slice(0, 200),
      initials:     getInitials(name.trim()),
      accentColor:  accentColor || '#1a3a1a',
      photoUrl,
      photoPublicId,
      cropX: clampNum(cropX, 0, 100, 50),
      cropY: clampNum(cropY, 0, 100, 50),
      zoom:  clampNum(zoom, 1, 3, 1),
    })
    return NextResponse.json({ success: true, data: member }, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
