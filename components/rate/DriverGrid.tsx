"use client"
import { useRatingStore } from "@/components/providers/RatingsProvider"
import { DriverWithRatingsAndComments, RaceWithRatings } from "@/lib/types"
import { useEffect, useState } from "react"
import DriverGridCard from "@/components/rate/DriverGridCard"
import DriverGridFooter from "@/components/rate/DriverGridFooter"

interface DriverGridProps {
    drivers: DriverWithRatingsAndComments[]
    race: RaceWithRatings
}

export default function DriverGrid({ drivers, race }: DriverGridProps) {
    const setRatedDriverCount = useRatingStore((state) => state.setRatedDriverCount)
    const [search, setSearch] = useState("");

    useEffect(() => {
        const initialCount = drivers.filter(driver => driver.driver_ratings.length > 0).length
        setRatedDriverCount(initialCount)
    }, [])

    // Sort drivers by team and then filter by the search value from driverGridHeader searchbar
    let sortedDrivers = [...drivers].sort((a, b) => {
        if (a.driver_entries[0].team_name < b.driver_entries[0].team_name) return -1
        if (a.driver_entries[0].team_name > b.driver_entries[0].team_name) return 1
        return 0
    });

    if (search) {
        sortedDrivers = sortedDrivers.filter(driver =>
            `${driver.first_name} ${driver.last_name}`.toLowerCase().includes(search.toLowerCase())
        )
    }


    return (
        <div className="flex flex-col min-h-screen">
            <DriverGridHeader search={search} onSearch={setSearch} />

            {/* Footer placed on top so it ends at top on mobile view */}
            <div className="max-md:px-gutter">
                <DriverGridFooter race={race} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2 flex-1 p-2 pb-4 md:pb-20 content-start px-gutter">
                {sortedDrivers.map((driver) => (
                    <DriverGridCard key={driver.id} driver={driver} race={race} />
                ))}
            </div>

        </div>

    )
}

// We realy need to make the ratingBar an component at some point

function DriverGridHeader({ search, onSearch }: { search: string, onSearch: (value: string) => void }) {
    const ratedDriverCount = useRatingStore((state) => state.ratedDriverCount)
    const percentage = (ratedDriverCount / 22) * 100

    return (
        <div className="md:sticky md:top-0 md:z-30 flex flex-col md:flex-row md:justify-between md:items-center py-2 mt-2 bg-background px-gutter gap-2">
            <div>
                <input
                    type="text"
                    placeholder="Search for driver..."
                    value={search}
                    onChange={e => onSearch(e.target.value)}
                    className="bg-card border rounded px-3 py-2 text-sm flex-1 outline-none max-md:w-full"
                />
            </div>

            <div className="flex items-center gap-4">
                <div className="w-32 h-1.5 bg-border rounded overflow-hidden">
                    <div
                        className="h-full rounded bg-primary transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                    />
                </div>
                <p className="text-muted-foreground text-sm tabular-nums">
                    {ratedDriverCount} <span>of 22 drivers rated</span>
                </p>
            </div>
        </div>
    )
}
