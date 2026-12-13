import { NextResponse } from 'next/server'
import TeamMember from '@/models/team.models.js'
import { uploadToCloudinary, deleteFromCloudinary } from '@/lib/cloudinary.js'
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

export async function PUT(request, props) {
  const params = await props.params;
  try {
    connectdb()
    await requireAuth(request)

    const form = await request.formData()
    const fields = sanitizeInput({
      name: form.get('name'),
      role: form.get('role'),
      phone: form.get('phone'),
      facebook: form.get('facebook'),
      accentColor: form.get('accentColor'),
      removePhoto: form.get('removePhoto'),
      cropX: form.get('cropX'),
      cropY: form.get('cropY'),
      zoom: form.get('zoom'),
    })
    const { name, role, phone, facebook, accentColor, removePhoto, cropX, cropY, zoom } = fields
    if (!name?.trim() || !role?.trim()) {
      return NextResponse.json({ success: false, message: 'Name and role are required' }, { status: 400 })
    }

    const existing = await TeamMember.findById(params.id)
    if (!existing) return NextResponse.json({ success: false, message: 'Team member not found' }, { status: 404 })

    let photoUrl = existing.photoUrl
    let photoPublicId = existing.photoPublicId
    let position = { cropX: clampNum(cropX, 0, 100, 50), cropY: clampNum(cropY, 0, 100, 50), zoom: clampNum(zoom, 1, 3, 1) }

    const file = form.get('photo')
    if (file instanceof File && file.size > 0) {
      validateImageFile(file)
      if (existing.photoPublicId) await deleteFromCloudinary(existing.photoPublicId).catch(() => {})
      const buffer = Buffer.from(await file.arrayBuffer())
      const result = await uploadToCloudinary(buffer, 'gurkha-lotus/team')
      photoUrl = result.secure_url
      photoPublicId = result.public_id
    } else if (removePhoto === 'true') {
      if (existing.photoPublicId) await deleteFromCloudinary(existing.photoPublicId).catch(() => {})
      photoUrl = null
      photoPublicId = null
      position = { cropX: 50, cropY: 50, zoom: 1 }
    }

    const member = await TeamMember.findByIdAndUpdate(
      params.id,
      {
        name: name.trim().slice(0, 80), role: role.trim().slice(0, 60),
        phone: (phone || '').trim().slice(0, 30), facebook: (facebook || '').trim().slice(0, 200),
        initials: getInitials(name.trim()), accentColor: accentColor || '#1a3a1a',
        photoUrl, photoPublicId, ...position,
      },
      { new: true }
    )
    return NextResponse.json({ success: true, data: member })
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(request, props) {
  const params = await props.params;
  try {
    connectdb()
    await requireAuth(request)

    const member = await TeamMember.findByIdAndDelete(params.id)
    if (!member) return NextResponse.json({ success: false, message: 'Team member not found' }, { status: 404 })
    if (member.photoPublicId) await deleteFromCloudinary(member.photoPublicId).catch(() => {})
    return NextResponse.json({ success: true, message: 'Team member deleted' })
  } catch (err) {
    return handleError(err)
  }
}
