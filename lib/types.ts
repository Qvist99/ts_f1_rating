import { Database } from "./supabase/merged-types";
import { PostgrestSingleResponse } from "@supabase/supabase-js";

// Base data from tables
export type Races = Database["public"]["Tables"]["races"]["Row"];

export type Drivers = Database["public"]["Tables"]["drivers"]["Row"];

export type DriverEntries =
    Database["public"]["Tables"]["driver_entries"]["Row"];

export type RaceRatings = Database["public"]["Tables"]["race_ratings"]["Row"];

export type DriverRatings =
    Database["public"]["Tables"]["driver_ratings"]["Row"];

export type DriverComments =
    Database["public"]["Tables"]["driver_comments"]["Row"];

export type DriverStats = Database["public"]["Views"]["driver_stats"]["Row"];

export type RaceRatingStats =
    Database["public"]["Views"]["race_rating_stats"]["Row"];

export type DriverStanding =
    Database["public"]["Tables"]["driver_standings"]["Row"];

export type ConstructorStanding =
    Database["public"]["Tables"]["constructor_standings"]["Row"];

export type UserProfile = Database["public"]["Tables"]["profiles"]["Row"];

export type RaceSession = {
    date_end: string;
    date_start: string;
    is_cancelled: boolean;
    session_name:
        | "Practice 1"
        | "Practice 2"
        | "Practice 3"
        | "Qualifying"
        | "Sprint"
        | "Race";
    session_type: "Practice" | "Qualifying" | "Race";
    session_key: string;
};

export type WeatherDataFromApi = {
    timestamp: string;
    trackTemp: number; // Track temperature (°C).
    rainfall: boolean; // Whether there is rainfall.
    windDirection: number; // Wind direction (°), from 0° to 359°.
    windSpeed: number; // Wind speed (m/s).
    humidity: number; // Relative humidity in percentage
    airTemp: number; // Air temperature (°C)
    pressure: number; // Air pressure (mbar).
};

export type DriverStandingFromApi = {
    meeting_key: number;
    session_key: number;
    driver_number: number;
    position_start: number;
    position_current: number;
    points_start: number;
    points_current: number;
};

export type ConstructorStandingFromApi = {
    meeting_key: number;
    session_key: number;
    team_name: string;
    position_start: number;
    position_current: number;
    points_start: number;
    points_current: number;
};

export type DriverWithCommentsAndStats = Drivers & {
    driver_entries: Omit<DriverEntries, "driver_id" | "season">[];
    driver_comments: {
        text: string;
        type: "positive" | "negative";
        updated_at: string;
        races: {
            race_name: string;
        };
        profiles: {
            display_name: string | null;
        };
    }[];
    driver_stats: DriverStats;
};

export type DriverWithRatingsAndComments = Drivers & {
    driver_entries: DriverEntries[];
    driver_ratings: DriverRatings[];
    driver_comments: Pick<DriverComments, "text" | "type">[];
};

export type RaceWithRatings = Races & {
    race_ratings: RaceRatings[];
};

export type DriverStandingsPromise = PromiseLike<
    PostgrestSingleResponse<
        {
            standings: DriverStandingFromApi[];
        } | null
    >
>;

export type ConstructorStandingsPromise = PromiseLike<
    PostgrestSingleResponse<
        {
            standings: ConstructorStandingFromApi[];
        } | null
    >
>;

export interface Comment {
    id: string;
    user_id: string;
    text: string;
    type: "positive" | "negative";
    updated_at: string;
}

export type DriverWithStats = DriverEntries & {
    drivers: Drivers;
    driver_stats: DriverStats;
};

export type DriverWithSeasonData = DriverEntries & {
    drivers: Drivers;
};

export type DriversPromise = PromiseLike<
    PostgrestSingleResponse<DriverWithSeasonData[]>
>;

export type DriversStatsPromise = PromiseLike<
    PostgrestSingleResponse<DriverStats[]>
>;

export type RaceRatingStatsPromise = PromiseLike<
    PostgrestSingleResponse<RaceRatingStats[]>
>;
