'use client'
import { RaceWithRatings } from "@/lib/types"

import { useRating } from "@/lib/hooks/useRating"
import { RatingButtons } from "@/components/rate/RatingButtons"
import { upsertRaceRating } from "@/lib/supabase/actions/raceRatings"


export default function DriverGridFooter({ race }: {
    race: RaceWithRatings

}) {
    const { localRating, outlineState, handleRate } = useRating({
        initialRating: race.race_ratings?.[0]?.rating,
        onSave: async (val) => await upsertRaceRating(race.id, race.meeting_key, val),
        type: "race"
    })


    const borderClass = {
        idle: 'border-t border-[#282D33] bg-card',
        updating: 'border-t border-amber-600 bg-[#1a1608]',
        saving: 'border-t border-amber-600 bg-[#1a1608]',
        saved: 'border-t border-green-700 bg-[#0f1a10]',
        error: 'border-t border-red-800 bg-[#1a0f0f]',
    }[outlineState]


    return (
        <div className={`md:fixed md:bottom-0 w-full py-3 flex flex-col md:flex-row md:items-center md:gap-6 transition-colors duration-200 ${borderClass} px-gutter`}>
            {/* Race info */}
            <div className="flex flex-col gap-0.5 min-w-32 shrink-0">
                <span className="text-lg uppercase tracking-wider font-condensed leading-none">Rate the race</span>
                <span className="text-xs text-muted-foreground">{race.country_name} - Round {race.round} </span>
            </div>

            <div className="w-px h-8 bg-border shrink-0 hidden md:block" />

            {/* Rating */}
            <div className="w-full hidden md:block">
                <RatingButtons value={localRating} onChange={handleRate} type="race" />
            </div>
            <div className="w-full md:hidden">
                <RatingButtons value={localRating} onChange={handleRate} type="driver" />
            </div>
        </div>
    )
}
