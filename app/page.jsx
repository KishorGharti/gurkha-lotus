import Navbar from '@/components/Navbar/Navbar'
import Hero from '@/components/Hero/Hero'
import About from '@/components/About/About'
import Services from '@/components/Services/Services'
import Team from '@/components/Team/Team'
import Footer from '@/components/Footer/Footer'
import CongratsPopup from '@/components/CongratsPopup/CongratsPopup'
import { getServicesData, getTeamData } from '@/lib/getSiteData.js';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [services, team] = await Promise.all([
    getServicesData().catch(() => []),
    getTeamData().catch(() => []),
  ]);

  return (
    <div className="app">
      <CongratsPopup />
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
