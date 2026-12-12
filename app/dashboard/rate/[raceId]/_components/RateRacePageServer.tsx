import { RatingStoreProvider } from "@/components/providers/RatingsProvider"
import Header from "@/components/ui/rate/Header"
import DriverGrid from "@/components/ui/rate/DriverGrid"
import { redirect } from "next/navigation"
import { getRaceWithRatings } from "@/lib/supabase/queries/races"
import { getDriversWithRatingsAndCommentsForRace } from "@/lib/supabase/queries/drivers"
import { getUser } from "@/lib/supabase/queries/auth"
import { getCurrentSeason } from "@/lib/supabase/queries/season"

interface RateRacePageServerProps {
    params: Promise<{ raceId: string }>
}

export default async function RateRacePageServer({ params }: RateRacePageServerProps) {
    const { raceId } = await params;

    const { data: { user } } = await getUser();

    if (!user) {
        console.error("User not authenticated");
        redirect("/dashboard");
    }

    const season = await getCurrentSeason();

    const [{ data: raceData, error: raceError }, { data: driversData, error: driversError }] = await Promise.all([
        getRaceWithRatings(raceId, user.id),
        getDriversWithRatingsAndCommentsForRace(raceId, user.id, season)
    ])

    if (raceError || driversError) {
        console.error("Error fetching data:", raceError || driversError);
        // Redir for now but probably should have a error component showing instead of just redirecting
        redirect("/dashboard");
    }

    const ratingDeadline = new Date(raceData.date_end)
    ratingDeadline.setDate(ratingDeadline.getDate() + 2)

    // in the future we might show what ratings the user made for that week but for now we just redirect as we dont have UI for that
    const now = new Date()
    if (now > ratingDeadline) {
        console.log("Rating deadline has passed, redirecting to dashboard.")
        redirect("/dashboard")
    }

    const drivers = driversData.map(rd => rd.drivers) ?? []

    return (
        <RatingStoreProvider>
            <Header raceWithRatings={raceData} />
            <DriverGrid drivers={drivers} race={raceData} />
        </RatingStoreProvider>
    )
}