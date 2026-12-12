import { SupabaseClient } from "@supabase/supabase-js";
import {
  type ConstructorStandingFromApi,
  type DriverStandingFromApi,
  getRecheckInterval,
  isConstructorStandingsComplete,
  isDriverStandingsComplete,
  normalizeConstructors,
  normalizeDrivers,
  sameData,
} from "./utils.ts";

const SLACK = 10 * 60 * 1000;

export default async function syncStandings(
  supabase: SupabaseClient,
): Promise<void> {
  console.log("Syncing standings...");

  const now = new Date();

  const { data: races, error: racesError } = await supabase
    .from("races")
    .select("id, date_start, date_end, sessions, meeting_key")
    .eq("is_cancelled", false)
    .order("date_end", { ascending: true });

  if (racesError) {
    console.error("Error fetching races:", racesError);
    return;
  }

  const completedPointSessions = (races ?? []).flatMap((race) =>
    (race.sessions as any[])
      .filter(
        (s) =>
          s.session_type === "Race" &&
          !s.is_cancelled &&
          new Date(s.date_end) < now,
      )
      .map((session) => ({ race, session }))
  );

  if (!completedPointSessions.length) {
    console.log("No completed point-scoring sessions yet, skipping...");
    return;
  }

  const { race: latestRace, session: latestPointSession } =
    completedPointSessions.reduce((latest, curr) =>
      new Date(curr.session.date_end) > new Date(latest.session.date_end)
        ? curr
        : latest
    );

  const latestSessionEnd = new Date(latestPointSession.date_end);
  // Season comes from the race, not the clock (see notes)
  const year = latestSessionEnd.getFullYear();

  const [
    { data: storedDrivers },
    { data: storedConstructors },
  ] = await Promise.all([
    supabase
      .from("driver_standings")
      .select("standings, checked_at")
      .eq("year", year)
      .maybeSingle(),
    supabase
      .from("constructor_standings")
      .select("standings, checked_at")
      .eq("year", year)
      .maybeSingle(),
  ]);

  // Decide whether to hit the API
  if (storedDrivers && storedConstructors) {
    // Use the older of the two so either one being stale triggers a sync
    const lastChecked = new Date(
      Math.min(
        new Date(storedDrivers.checked_at).getTime(),
        new Date(storedConstructors.checked_at).getTime(),
      ),
    );

    if (lastChecked > latestSessionEnd) {
      // Already checked since the race ended: are we still in the re-check window?
      const interval = getRecheckInterval(
        now.getTime() - latestSessionEnd.getTime(),
      );

      if (interval === null) {
        console.log("Outside re-check window, skipping...");
        return;
      }
      if (now.getTime() - lastChecked.getTime() < interval - SLACK) {
        console.log("Checked recently, skipping...");
        return;
      }
    }
  }

  const meetingKey = latestRace.meeting_key;
  const sessionKey = latestPointSession.session_key;
  console.log(
    "Syncing standings for meeting:",
    meetingKey,
    "session:",
    sessionKey,
  );

  const [driverRes, constructorRes] = await Promise.all([
    fetch(
      `https://api.openf1.org/v1/championship_drivers?meeting_key=${meetingKey}&session_key=${sessionKey}`,
    ),
    fetch(
      `https://api.openf1.org/v1/championship_teams?meeting_key=${meetingKey}&session_key=${sessionKey}`,
    ),
  ]);

  if (!driverRes.ok) {
    console.error("Error fetching driver standings:", driverRes.statusText);
    return;
  }
  if (!constructorRes.ok) {
    console.error(
      "Error fetching constructor standings:",
      constructorRes.statusText,
    );
    return;
  }

  const [driverData, constructorData] = await Promise.all([
    driverRes.json() as Promise<DriverStandingFromApi[]>,
    constructorRes.json() as Promise<ConstructorStandingFromApi[]>,
  ]);

  if (!isDriverStandingsComplete(driverData)) {
    console.error("Driver standings data is incomplete, skipping...");
    return;
  }
  if (!isConstructorStandingsComplete(constructorData)) {
    console.error("Constructor standings data is incomplete, skipping...");
    return;
  }

  const timestamp = new Date().toISOString();

  const driversChanged = !storedDrivers ||
    !sameData(
      normalizeDrivers(storedDrivers.standings),
      normalizeDrivers(driverData),
    );

  const constructorsChanged = !storedConstructors ||
    !sameData(
      normalizeConstructors(storedConstructors.standings),
      normalizeConstructors(constructorData),
    );

  const [{ error: driverError }, { error: constructorError }] = await Promise
    .all([
      driversChanged
        ? supabase.from("driver_standings").upsert(
          {
            year,
            standings: driverData,
            updated_at: timestamp,
            checked_at: timestamp,
          },
          { onConflict: "year" },
        )
        : supabase
          .from("driver_standings")
          .update({ checked_at: timestamp })
          .eq("year", year),
      constructorsChanged
        ? supabase.from("constructor_standings").upsert(
          {
            year,
            standings: constructorData,
            updated_at: timestamp,
            checked_at: timestamp,
          },
          { onConflict: "year" },
        )
        : supabase
          .from("constructor_standings")
          .update({ checked_at: timestamp })
          .eq("year", year),
    ]);

  if (driverError) {
    console.error("Error saving driver standings:", driverError);
  } else {
    console.log(
      driversChanged
        ? "Driver standings updated!"
        : "Driver standings unchanged.",
    );
  }

  if (constructorError) {
    console.error("Error saving constructor standings:", constructorError);
  } else {
    console.log(
      constructorsChanged
        ? "Constructor standings updated!"
        : "Constructor standings unchanged.",
    );
  }
}
