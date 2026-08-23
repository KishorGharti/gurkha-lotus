import { NextResponse } from 'next/server'
import { getPhotosData } from '@/lib/getPhotosData.js'
import { handleError } from '@/lib/errors.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getPhotosData()
    return NextResponse.json({ success: true, data })
  } catch (err) {
    return handleError(err)
  }
}
