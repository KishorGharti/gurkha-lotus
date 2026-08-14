import Service from '@/models/service.models.js'
import TeamMember from '@/models/team.models.js'
import { connectdb } from '@/lib/mongodb.js'

// Read straight from Mongo for the homepage's server-side render, the same way
// lib/getPhotosData.js does for the photo slots. The Services and Team sections
// used to ship a hardcoded copy of the content in the bundle and only replace
// it after hydration via fetch('/api/services') — so every refresh flashed the
// placeholder text, and if that fetch failed (a 429, an offline moment) the
// placeholder is what the visitor was left looking at. Rendering the real rows
// server-side means the first byte of HTML already has the database content.
//
// toJSON() applies each model's transform (drops _id/__v, adds the `id`
// virtual), which also makes the result a plain object safe to hand to a
// client component as a prop.
const toPlain = (docs) => docs.map((doc) => doc.toJSON())

export async function getServicesData() {
  await connectdb()
  return toPlain(await Service.find().sort({ order: 1, createdAt: 1 }))
}

export async function getTeamData() {
  await connectdb()
  return toPlain(await TeamMember.find().sort({ order: 1, createdAt: 1 }))
}
