import Link from "next/link"
import { RaceWithRatings } from "@/lib/types"
import { SavingState } from "@/components/rate/SavingState"
import { ChevronLeft } from "lucide-react"


export default function Header({ raceWithRatings }: { raceWithRatings: RaceWithRatings }) {
    return (
        <div className="flex flex-col border-b bg-card px-gutter">
            <TopBar raceWithRatings={raceWithRatings} />
        </div>
    )
}


function findLatestSession(sessions: RaceWithRatings["sessions"], now: Date) {
    const pastSessions = sessions.filter(session => new Date(session.date_end) < now)
    if (pastSessions.length === 0) return null
    return pastSessions.reduce((latest, session) => {
        return new Date(session.date_end) > new Date(latest.date_end) ? session : latest
    })
}

function TopBar({ raceWithRatings }: { raceWithRatings: RaceWithRatings }) {
    return (
        <div className="h-14 flex justify-between items-center">

            <div className="flex gap-4 items-center h-full">
                <Link href="/dashboard" className="flex items-center text-sm text-muted-foreground px-2 rounded hover:text-primary">
                    <ChevronLeft className="w-4 h-4 inline-block mr-1" />
                    Back
                </Link>
                <Seperator />
                <h2 className="font-condensed text-xl sm:text-2xl">Rate Round</h2>
            </div>

            <div className="flex gap-4 items-baseline">
                <SavingState />
                <p className="font-condensed hidden sm:block">
                    {raceWithRatings.race_name} - Round {raceWithRatings.round}
                </p>

            </div>
        </div>
    )
}


//Keep for now might do something with this in the future
function BottomBar({ sessions }: { sessions: RaceWithRatings["sessions"] }) {
    const now = new Date()

    const latestSession = findLatestSession(sessions, now)

    // last session in the array is last session of hte weekend
    const lastSessionOfWeekend = sessions[sessions.length - 1]

    // rating closes 2 days after last session ends
    // Format as "May 26 23:59" as example
    const ratingCloseDate = new Date(new Date(lastSessionOfWeekend.date_end).getTime() + 2 * 24 * 60 * 60 * 1000)

    const formatedCloseDate = ratingCloseDate.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    })
    return (
        <div className="flex items-center justify-between py-2">
            <div className="flex gap-4">
                <div className="flex items-center gap-10">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-[#f59e0b] mt-0.5"></div>
                        <p className="text-text-muted">Last session:</p>
                        <p className="font-condensed">{latestSession ? latestSession.session_name : "N/A"}</p>
                    </div>
                    <div>
                        <p className="text-text-muted font-condensed font-bold">Window closes {formatedCloseDate}</p>
                    </div>
                </div>
            </div>

            <div>
                <div className="flex">
                    <div className="text-xs px-3 py-1 border border-border rounded-l text-text-muted border-r-0">
                        Opens at Race
                    </div>
                    <div className="text-xs px-3 py-1 border border-red-800/40 bg-red-950/30 text-red-400">
                        Race
                    </div>
                    <div className="text-xs px-3 py-1 border border-border rounded-r text-text-muted border-l-0">
                        +2 days post-race
                    </div>
                </div>
            </div>
        </div>
    )
}

//Another seperator has hit the codebase xdd
function Seperator() {
    return (
        <div className="h-[80%] w-px bg-border" />
    )
}
