import Service from '@/models/service.models.js'
import TeamMember from '@/models/team.models.js'
import { connectdb } from '@/lib/mongodb.js';

const toPlain = (docs) => docs.map((doc) => doc.toJSON());

export async function getServicesData() {
  await connectdb()
  return toPlain(await Service.find().sort({ order: 1, createdAt: 1 }))
}

export async function getTeamData() {
  await connectdb()
  return toPlain(await TeamMember.find().sort({ order: 1, createdAt: 1 }))
}
