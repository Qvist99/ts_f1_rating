import { Races } from "@/lib/types"
import { getCurrOrNextRace } from "@/lib/races/getCurrOrNextRace"

import { TrackOutline } from '@/components/ui/landingPage/TrackOutline'
import { getTrack } from "@/lib/tracks"

interface HeroProps {
    races: Races[] | null

};


export default function Hero({ races }: HeroProps) {
    const currOrNextRace = getCurrOrNextRace(races)

    console.log(currOrNextRace)

    const d = getTrack(70);
    //madring missing 153

    const round = currOrNextRace?.round || "1"
    const raceLocation = currOrNextRace?.race_location || "Sakhir"
    const raceNameWithoutGrandPrix = currOrNextRace?.race_name?.replace(" Grand Prix", "") || "Bahrain" // split out the grand prix part



    const now = new Date()

    const raceStart = new Date(currOrNextRace?.date_start || "2027-03-12")
    const raceEnd = new Date(currOrNextRace?.date_end || "2027-03-14")

    const isRaceWeekendLive = currOrNextRace && raceStart <= now && raceEnd >= now

    // Rating period: race end + 2 days
    const isRatingPeriodActive = currOrNextRace && raceStart <= now && raceEnd.getTime() + 2 * 24 * 60 * 60 * 1000 >= now.getTime()


    const raceDate = `${raceStart?.toLocaleString('default', { month: 'short' })} ${raceStart?.getDate()}${raceEnd ? ` - ${raceEnd?.toLocaleString('default', { month: 'short' })} ${raceEnd?.getDate()}` : ""}`

    const isUpcomingRace = currOrNextRace && raceStart > now


    /*added later 
    const circuitKey = currOrNextRace?.circuit_key || "bahrain"
    */


    return (
        <section id="hero" className="px-gutter-landing">
            <header className="flex min-h-[60svh] flex-col pt-25 pb-10 lg:min-h-[70svh] lg:py-0">
                <div className="mx-auto grid w-full max-w-420 flex-1 items-center gap-10 lg:grid-cols-2 lg:gap-8">
                    <div>
                        <p className="text-sm text-muted-foreground">Round {round} · {raceLocation}</p>
                        <h1 className="mt-1 lg:mt-3 font-condensed text-4xl font-bold leading-none sm:text-6xl md:text-7xl xl:text-9xl">
                            {raceNameWithoutGrandPrix}<br className="hidden lg:block" /> <span className="whitespace-nowrap">Grand Prix</span>
                        </h1>
                        <p className="lg:mt-5 text-muted-foreground">{raceDate}</p>
                        <RaceWeekendStatus isRaceWeekendLive={isRaceWeekendLive} isRatingPeriodActive={isRatingPeriodActive} isUpcomingRace={isUpcomingRace} />
                    </div>
                    {d && (
                        <div className="w-full md:max-w-xl lg:max-w-none">
                            <TrackOutline d={d} />
                        </div>
                    )}
                </div>
            </header>
        </section>
    )

}

function RaceWeekendStatus({ isRaceWeekendLive, isRatingPeriodActive, isUpcomingRace }: { isRaceWeekendLive: boolean | null, isRatingPeriodActive: boolean | null, isUpcomingRace: boolean | null }) {

    let statusText = "2027 season opener"
    if (isRaceWeekendLive) {
        statusText = "Race Weekend Live"
    } else if (isRatingPeriodActive) {
        statusText = "Rating period active"
    } else if (isUpcomingRace) {
        statusText = "Upcoming Race"
    }

    return (
        <div className="mt-1 flex items-center gap-2">
            <div className="mt-1 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <p>{statusText}</p>
            </div>
        </div>
    )
}

