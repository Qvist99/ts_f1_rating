import { cache } from "react";
import { createClient } from "@/lib/supabase/server"; // your existing helper

export const getCurrentSeason = cache(async (): Promise<number> => {
    const supabase = await createClient();

    const { data } = await supabase
        .from("driver_entries")
        .select("season")
        .order("season", { ascending: false })
        .limit(1)
        .maybeSingle();

    // Fallback if driver_entries table for some reason has no data
    return data?.season ?? new Date().getUTCFullYear();
});
