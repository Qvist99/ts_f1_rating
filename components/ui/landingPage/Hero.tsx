import { Races } from "@/lib/types"
import { TrackOutline } from '@/components/ui/landingPage/TrackOutline'
import { getTrack } from "@/lib/tracks"

interface HeroProps {
    nextRace: Races | null
};

// Hard coded fallbacks will always be next seasons opener to cover the small gap of missing data.
export default function Hero({ nextRace }: HeroProps) {
    const circuitKey = nextRace?.circuit_key

    const d = getTrack(circuitKey || 63);
    //madring missing 153

    const round = nextRace?.round || "1"
    const raceLocation = nextRace?.race_location || "Sakhir"
    const raceNameWithoutGrandPrix = nextRace?.race_name?.replace(" Grand Prix", "") || "Bahrain" // split out the grand prix part



    const now = new Date()

    const raceStart = new Date(nextRace?.date_start || "2027-03-12")
    const raceEnd = new Date(nextRace?.date_end || "2027-03-14")

    const isRaceWeekendLive = nextRace && raceStart <= now && raceEnd >= now

    // Rating period: race end + 2 days
    const isRatingPeriodActive = nextRace && raceStart <= now && raceEnd.getTime() + 2 * 24 * 60 * 60 * 1000 >= now.getTime()


    const raceDate = `${raceStart?.toLocaleString('default', { month: 'short' })} ${raceStart?.getDate()}${raceEnd ? ` - ${raceEnd?.toLocaleString('default', { month: 'short' })} ${raceEnd?.getDate()}` : ""}`

    const isUpcomingRace = nextRace && raceStart > now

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

