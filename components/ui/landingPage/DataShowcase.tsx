import Link from 'next/link'
import Tabs from "@/components/ui/dashboard/Tabs"
import SectionLabel from "./SectionLabel"
import StandingsList from '../dashboard/SeasonOverview/StandingsList'
import { SNAPSHOT } from '@/lib/season-snapshot'


interface DataShowcaseProps {

}


export default function DataShowcase() {
    return (
        <section id="standings" className="py-24 border-t grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-20 px-gutter-landing">

            {/* Copy */}
            <div>
                <SectionLabel>Standings & Ratings</SectionLabel>
                <h2 className="font-condensed font-extrabold text-[clamp(2rem,3.5vw,3.2rem)] uppercase tracking-[-0.01em] leading-none mb-8 lg:max-w-120">
                    Points tell one story. Fans tell another.
                </h2>
                <p className="text-muted-foreground font-light leading-[1.75] lg:max-w-100 mb-4">
                    Follow the championship the way you always have, with live driver and constructor standings updated after every round.
                </p>
                <p className="text-muted-foreground font-light leading-[1.75] lg:max-w-100">
                    Then flip to the fan view. See which drivers and which races the crowd rated highest, and where that disagrees with the points table.
                </p>
                <div className="mt-8">
                    {/* <Link
                        href="/dashboard/user-comments"
                        className="inline-flex items-center gap-2 bg-primary text-background font-condensed font-bold text-sm tracking-[0.08em] uppercase py-3 px-5.5 rounded hover:bg-primary/80 transition-all"
                    >
                        Explore the Data
                    </Link> */}
                </div>
            </div>

            {/* Card */}
            <DataCard />
        </section>
    )
}




function DataCard() {

    const standingsListItems = SNAPSHOT.drivers
    const constructorStandingsListItems = SNAPSHOT.constructors
    const driverRatingsListItems = SNAPSHOT.driverRatings
    const raceRatingsListItems = SNAPSHOT.raceRatings

    const season = SNAPSHOT.season
    const finalRound = SNAPSHOT.finalRound
    const finalRaceName = SNAPSHOT.finalRaceName



    return (
        <div className="bg-card border rounded-[6px]">
            {/* Header */}
            <div className="flex items-center justify-between px-4.5 py-3.5 border-b">
                <div>
                    <div className="font-condensed text-[0.72rem] tracking-widest uppercase text-muted-foreground">Round {finalRound || 7} · {season} Season</div>
                    <div className="font-condensed text-[0.95rem] font-bold uppercase tracking-wider">{finalRaceName || "Canadian Grand Prix"}</div>
                </div>
                <div className="font-condensed text-[0.68rem] font-bold tracking-widest uppercase py-0.75 px-2.5 rounded-xs bg-muted-foreground/7 text-muted-foreground">
                    End of season {season}
                </div>
            </div>

            <div className=" h-128 md:h-124">
                <Tabs
                    tabs={[
                        { id: "Drivers", label: "Drivers", content: <StandingsList items={standingsListItems} valueSuffix="pts" showRatingBar={false} showDelta={true} emptyStateText="No driver standings available" /> },
                        { id: "Constructors", label: "Constructors", content: <StandingsList items={constructorStandingsListItems} valueSuffix="pts" showRatingBar={false} showDelta={true} emptyStateText="No constructor standings available" /> },
                        { id: "Driver Ratings", label: "Driver Ratings", content: <StandingsList items={driverRatingsListItems} valueSuffix="/10" showRatingBar={true} showDelta={false} emptyStateText="No driver ratings available" /> },
                        { id: "Race Ratings", label: "Race Ratings", content: <StandingsList items={raceRatingsListItems} valueSuffix="/10" showRatingBar={true} showDelta={false} emptyStateText="No race ratings available" /> },
                    ]}
                />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-4.5 py-2.75 border-t border-card-border bg-card">
                <span className="text-[0.7rem] text-muted-foreground">Fan-powered ratings · {season} Season</span>
                {/* <Link
                    href="/dashboard"
                    className="font-condensed text-[0.72rem] font-bold tracking-[0.08em] uppercase px-3.5 py-2.5 rounded-xs border border-primary text-primary hover:bg-primary hover:text-background transition-colors"
                >
                    Rate Drivers
                </Link> */}
            </div>
        </div>
    )
}