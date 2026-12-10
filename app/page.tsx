import { Suspense } from 'react'
import Navbar from '@/components/ui/landingPage/Navbar'
import Hero from '@/components/ui/landingPage/Hero'
import FanOpinion from '@/components/ui/landingPage/FanOpinion'
import Schedule from '@/components/ui/landingPage/Schedule'
import DataShowcase from '@/components/ui/landingPage/DataShowcase'
import Footer from '@/components/ui/landingPage/Footer'
import { getRacesBySeason } from "@/lib/supabase/queries/races"
import { connection } from "next/server";

async function LandingPage() {
  await connection();
  const currYear = new Date().getFullYear()

  const startOfYear = new Date(currYear, 0, 1).toISOString()
  const endOfYear = new Date(currYear, 11, 31).toISOString()


  const { data: races } = await getRacesBySeason(startOfYear, endOfYear);

  return (
    <main
      className="-mx-36 px-60 min-h-screen max-h-screen overflow-y-scroll scroll-smooth"
    >
      <Navbar />
      <Hero races={races} />
      <FanOpinion races={races} />
      <Schedule races={races} />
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