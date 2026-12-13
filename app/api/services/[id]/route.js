import { NextResponse } from 'next/server'
import Service from '@/models/service.models.js'
import { connectdb } from '@/lib/mongodb.js'
import { requireAuth } from '@/lib/auth.js'
import { sanitizeInput } from '@/lib/sanitize.js'
import { handleError } from '@/lib/errors.js'

const TITLE_WORD_LIMIT = 10
const DESCRIPTION_WORD_LIMIT = 300

const limitWords = (text, max) => text.trim().split(/\s+/).slice(0, max).join(' ')

export async function PUT(request, props) {
  const params = await props.params;
  try {
    connectdb()
    await requireAuth(request)

    const { title, description, features } = sanitizeInput(await request.json())
    if (!title?.trim() || !description?.trim()) {
      return NextResponse.json({ success: false, message: 'Title and description are required' }, { status: 400 })
    }

    const service = await Service.findByIdAndUpdate(
      params.id,
      {
        title:       limitWords(title, TITLE_WORD_LIMIT),
        description: limitWords(description, DESCRIPTION_WORD_LIMIT),
        features:    (features || []).map(f => f.trim()).filter(Boolean).slice(0, 8),
      },
      { new: true, runValidators: true }
    )
    if (!service) return NextResponse.json({ success: false, message: 'Service not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: service })
  } catch (err) {
    return handleError(err)
  }
}

export async function DELETE(request, props) {
  const params = await props.params;
  try {
    connectdb()
    await requireAuth(request)

    const service = await Service.findByIdAndDelete(params.id)
    if (!service) return NextResponse.json({ success: false, message: 'Service not found' }, { status: 404 })
    return NextResponse.json({ success: true, message: 'Service deleted' })
  } catch (err) {
    return handleError(err)
  }
}
