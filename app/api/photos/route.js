import { NextResponse } from 'next/server'
import { getPhotosData } from '@/lib/getPhotosData.js'
import { handleError } from '@/lib/errors.js'

// This route takes no params/cookies, so Next's build would otherwise treat
// it as static and bake in a single build-time snapshot — breaking the
// always-fresh-unless-cached behavior lib/photoCache.js is meant to provide
// (clearPhotoCache() on upload/delete would then never have any effect in
// production). Force it to run per-request like every other API route here.
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const data = await getPhotosData()
    return NextResponse.json({ success: true, data })
  } catch (err) {
    return handleError(err)
  }
}
