"use server";

import { createClient } from "@/lib/supabase/server";

export async function getDriversBySeason(year: number) {
    const supabase = await createClient();

    return supabase
        .from("driver_entries")
        .select("*, drivers(*)")
        .eq("season", year);
}

export async function getDriversWithComments(year: number, limit: number) {
    const supabase = await createClient();

    return supabase
        .from("drivers")
        .select(
            `*,
            driver_entries!inner(driver_number, team_name, team_color),
            driver_comments(
                text, type, updated_at,
                races(race_name),
                profiles(display_name)
            )`,
        )
        .eq("driver_entries.season", year)
        .limit(limit, { referencedTable: "driver_comments" });
}

export async function getDriverStats(year: number) {
    const supabase = await createClient();

    return supabase
        .from("driver_stats")
        .select("*")
        .eq("season", year);
}

export async function getDriversWithStatsByIds(driverIds: string[]) {
    const supabase = await createClient();

    return supabase
        .from("driver_stats")
        .select("*")
        .in("driver_id", driverIds);
}

export async function getDriversWithRatingsAndCommentsForRace(
    raceId: string,
    userId: string,
    season: number,
) {
    const supabase = await createClient();

    return supabase
        .from("race_drivers")
        .select(
            `race_id,
        drivers!inner(
            *,
            driver_entries!inner(*),
            driver_ratings!left(*),
            driver_comments!left(
                text, type
            )
        )`,
        )
        .eq("race_id", raceId)
        .eq("drivers.driver_entries.season", season)
        .eq("drivers.driver_ratings.race_id", raceId)
        .eq("drivers.driver_ratings.user_id", userId);
}
