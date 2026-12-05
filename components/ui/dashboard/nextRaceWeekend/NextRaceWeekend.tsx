import Image from "next/image";
import NextSession from "./NextSession";
import WeatherAtTrack from "./WeatherAtTrack";
import Link from "next/link";
import GuestRateDriversButton from "./GuestRateDriversButton";
import { Races } from "@/lib/types"
import type { User } from "@supabase/supabase-js"

interface NextRaceWeekendProps {
    user: User | null;
    raceData: Races;
}

export default async function NextRaceWeekend({ user, raceData }: NextRaceWeekendProps) {

    const sessions = raceData.sessions || [];

    const raceSession = sessions.find(session => session.session_name === "Race")

    const raceSessionStarted = raceSession ? new Date(raceSession.date_start) <= new Date() : false;

    const startDate = new Date(raceData.date_start).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const endDate = new Date(raceData.date_end).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const dateDisplay = startDate === endDate ? startDate : `${startDate} - ${endDate}`;

    return (
        <div className="h-full flex flex-col">
            <div className="flex justify-between mb-3">
                <div className="flex gap-4 items-center justify-center">
                    {/* Find svgs for the countries and map them instead as the images from the api are suboptimal */}
                    <div className="w-10 h-10 rounded-full overflow-hidden relative">
                        <Image
                            src={raceData.country_flag_url}
                            alt={raceData.country_name}
                            fill
                            sizes="120px"
                            className="object-cover"
                        />
                    </div>

                    <div>
                        <h2 className="text-2xl text-text-primary leading-7 mb-0 font-condensed">{raceData.race_name}</h2>
                        <p className="text-xs text-muted-foreground">{raceData.circuit_name} - Round {raceData.round}</p>
                    </div>
                </div>

                <div>
                    <Image
                        src={raceData.circuit_image_url}
                        alt={raceData.circuit_name}
                        width={70}
                        height={52.5}
                        style={{ height: "auto" }}
                    />
                </div>

            </div>

            <div className="flex justify-between gap-4 border-t border-b border-card-border -mx-4 px-4 -my-2 py-2">
                {/* Next session component - track weather box and Rate drivers button */}
                <NextSession sessions={raceData.sessions} />
                <div className="flex w-[30%]  rounded">
                    <WeatherAtTrack sessions={raceData.sessions} />
                </div>

            </div>

            <div className="flex justify-between items-center mt-4 h-full w-full">
                <p className="text-muted-foreground text-sm">{dateDisplay}</p>

                {raceSessionStarted ? (
                    user ? (
                        <Link
                            href={`dashboard/rate/${raceData.id}`}
                            className="flex gap-2 items-center px-4 py-2 border hover:border-primary text-sm transition-colors rounded"
                        >
                            Rate Drivers
                        </Link>
                    ) : (
                        <GuestRateDriversButton />
                    )
                ) : (
                    <span title="Will be made available when the main race starts" className="flex gap-2 items-center px-4 py-2 bg-accent text-muted-foreground rounded cursor-not-allowed border text-sm">
                        Rate Drivers
                    </span>
                )}
            </div>

        </div>
    )
}
