import { NextResponse } from 'next/server'
import Service from '@/models/service.models.js'
import { connectdb } from '@/lib/mongodb.js'
import { requireAuth } from '@/lib/auth.js'
import { sanitizeInput } from '@/lib/sanitize.js'
import { handleError } from '@/lib/errors.js'

const TITLE_WORD_LIMIT = 10
const DESCRIPTION_WORD_LIMIT = 300

const limitWords = (text, max) => text.trim().split(/\s+/).slice(0, max).join(' ')

// This GET takes no params or cookies, so `next build` would otherwise treat it
// as static and bake a build-time snapshot of the services into the output —
// every request then replayed that snapshot and admin edits never appeared.
// Same force-dynamic as app/api/photos/route.js.
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectdb()
    const services = await Service.find().sort({ order: 1, createdAt: 1 })
    return NextResponse.json(
      { success: true, data: services },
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

    const { title, description, features } = sanitizeInput(await request.json())
    if (!title?.trim() || !description?.trim()) {
      return NextResponse.json({ success: false, message: 'Title and description are required' }, { status: 400 })
    }

    const service = await Service.create({
      title:       limitWords(title, TITLE_WORD_LIMIT),
      description: limitWords(description, DESCRIPTION_WORD_LIMIT),
      features:    (features || []).map(f => f.trim()).filter(Boolean).slice(0, 8),
    })
    return NextResponse.json({ success: true, data: service }, { status: 201 })
  } catch (err) {
    return handleError(err)
  }
}
