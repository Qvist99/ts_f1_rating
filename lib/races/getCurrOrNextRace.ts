import { Races } from "@/lib/types";

export function getCurrOrNextRace(races: Races[] | null): Races | null {
    if (!races || races.length === 0) return null;

    // A race round ends 2 days after the final date_end of race as our rating window closes at that time
    const now = new Date();
    for (const race of races) {
        const raceEnd = new Date(race.date_end);
        raceEnd.setDate(raceEnd.getDate() + 2);
        if (now <= raceEnd) {
            return race;
        }
    }
    return null;
}
