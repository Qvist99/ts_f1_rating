import { Suspense } from 'react'
import { Navbar } from '@/components/landingPage/Navbar'
import { Hero } from '@/components/landingPage/Hero'
import { FanOpinion } from '@/components/landingPage/FanOpinion'
import { Schedule } from '@/components/landingPage/Schedule'
import { DataShowcase } from '@/components/landingPage/DataShowcase'
import { Footer } from '@/components/landingPage/Footer'
import { getRacesBySeason, getNextRace } from "@/lib/supabase/queries/races"
import { connection } from "next/server";
import { getLatestRaceSeason } from "@/lib/supabase/queries/season"


async function LandingPage() {
  await connection();
  const currYear = new Date().getFullYear()
  const activeSeason = await getLatestRaceSeason()
  const currentSeason = activeSeason || new Date().getFullYear()

  const startOfYear = new Date(currentSeason, 0, 1).toISOString()
  const endOfYear = new Date(currentSeason, 11, 31).toISOString()

  const [{ data: races, error: racesError }, { data: nextRace, error: nextRaceError }] = await Promise.all([
    getRacesBySeason(startOfYear, endOfYear),
    getNextRace()
  ])

  //Dont need to do anything with these errors beyond logging them
  if (racesError) {
    console.error("Error fetching races:", racesError);
  }
  if (nextRaceError) {
    console.error("Error fetching next race:", nextRaceError);
  }



  return (
    <main
      className="h-dvh overflow-y-scroll scroll-smooth"
    >
      <Navbar />
      <Hero nextRace={nextRace} />
      <FanOpinion races={races} />
      <Schedule races={races} season={currentSeason} />
      <DataShowcase />
      <Footer currYear={currYear} />
    </main>
  )
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <LandingPage />
    </Suspense>
  )
}