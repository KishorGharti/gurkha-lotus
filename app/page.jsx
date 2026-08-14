import Navbar from '@/components/Navbar/Navbar'
import Hero from '@/components/Hero/Hero'
import About from '@/components/About/About'
import Services from '@/components/Services/Services'
import Team from '@/components/Team/Team'
import Footer from '@/components/Footer/Footer'
import { getServicesData, getTeamData } from '@/lib/getSiteData.js'

// Same reasoning as the root layout's force-dynamic: without it Next would
// prerender this page once at build time and every visitor would keep getting
// that build-time snapshot of the services/team lists, no matter what the
// admin panel changed afterwards.
export const dynamic = 'force-dynamic'

export default async function Home() {
  // Fetched server-side so the initial HTML carries the real database rows.
  // Falls back to an empty list on failure (rather than to placeholder
  // content), so a transient DB error can never show visitors invented
  // services or team members — the client-side refresh inside each component
  // fills them in once the database is reachable again.
  const [services, team] = await Promise.all([
    getServicesData().catch(() => []),
    getTeamData().catch(() => []),
  ])

  return (
    <div className="app">
      <Navbar />
      <main>
        <div id="home"><Hero /></div>
        <div id="about"><About /></div>
        <div id="services"><Services initialServices={services} /></div>
        <div id="team"><Team initialTeam={team} /></div>
      </main>
      <Footer />
    </div>
  )
}
