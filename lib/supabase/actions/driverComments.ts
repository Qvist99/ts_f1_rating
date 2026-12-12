"use server";
import { getAuthenticatedUser } from "@/lib/supabase/queries/auth";
import { DriverComments } from "@/lib/types";

export async function saveDriverComment(
    driverId: string,
    raceId: string,
    type: "positive" | "negative",
    text: string,
) {
    const { supabase, user } = await getAuthenticatedUser();

    if (!text) {
        return supabase
            .from("driver_comments")
            .delete()
            .match({
                user_id: user.id,
                race_id: raceId,
                driver_id: driverId,
                type,
            });
    }

    return supabase.from("driver_comments").upsert(
        {
            user_id: user.id,
            race_id: raceId,
            driver_id: driverId,
            type,
            text: text,
        },
        { onConflict: "user_id, race_id, driver_id, type" },
    );
}
