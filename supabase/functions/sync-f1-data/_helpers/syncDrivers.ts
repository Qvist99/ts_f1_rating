import { SupabaseClient } from "@supabase/supabase-js";

import type { DriverFromAPI } from "../_helpers/types.ts";

export default async function syncDrivers(
  supabase: SupabaseClient,
  throttle: () => Promise<void>,
  activeMeetingKey: number,
  meetingKeyToRaceId: Map<number, string>,
  meetingKeyToSessionKey: Map<number, number | undefined>,
): Promise<void> {
  const season = new Date().getFullYear();
  console.log(`Syncing drivers for meeting ${activeMeetingKey}...`);

  const raceId = meetingKeyToRaceId.get(activeMeetingKey);
  const sessionKey = meetingKeyToSessionKey.get(activeMeetingKey);

  if (!raceId) {
    console.error(`No race_id found for meeting ${activeMeetingKey}`);
    return;
  }

  if (!sessionKey) {
    console.error(`No race session_key found for meeting ${activeMeetingKey}`);
    return;
  }

  await throttle();

  const res = await fetch(
    `https://api.openf1.org/v1/drivers?session_key=${sessionKey}`,
  );

  if (!res.ok) {
    console.error(
      `Failed to fetch drivers for session ${sessionKey}: ${res.status}`,
    );
    return;
  }

  const driversRaw = (await res.json()) as DriverFromAPI[];

  // dedupe just in case the api returns duplicate drivers for a session
  const uniqueDrivers = [
    ...new Map(driversRaw.map((d) => [d.driver_number, d])).values(),
  ];

  if (uniqueDrivers.length === 0) {
    console.error(`No drivers returned for session ${sessionKey}`);
    return;
  }

  // 1. Upsert the persistent driver identities
  const driversToUpsert = uniqueDrivers.map((driver) => ({
    acronym: driver.name_acronym,
    first_name: driver.first_name,
    last_name: driver.last_name,
  }));

  const { data: upsertedDrivers, error: driversError } = await supabase
    .from("drivers")
    .upsert(driversToUpsert, { onConflict: "first_name, last_name" })
    .select("id, first_name, last_name");

  if (driversError || !upsertedDrivers) {
    console.error(
      `Error upserting drivers for meeting ${activeMeetingKey}:`,
      driversError,
    );
    return;
  }

  console.log(`Drivers upserted: ${upsertedDrivers.length} rows`);

  const nameKey = (first: string, last: string) => `${first} ${last}`;

  const driverIdByName = new Map(
    upsertedDrivers.map((d) => [nameKey(d.first_name, d.last_name), d.id]),
  );

  // 2. Upsert the per-season entries (number, team)
  const entriesToUpsert = uniqueDrivers.flatMap((driver) => {
    const driverId = driverIdByName.get(
      nameKey(driver.first_name, driver.last_name),
    );
    if (!driverId) {
      console.error(
        `No driver id found for ${
          nameKey(driver.first_name, driver.last_name)
        }`,
      );
      return [];
    }
    return [
      {
        driver_id: driverId,
        season,
        driver_number: driver.driver_number,
        team_name: driver.team_name,
        team_color: driver.team_colour,
      },
    ];
  });

  const { error: entriesError } = await supabase
    .from("driver_entries")
    .upsert(entriesToUpsert, { onConflict: "driver_id, season" });

  if (entriesError) {
    console.error(
      `Error upserting driver_entries for season ${season}:`,
      entriesError,
    );
    return;
  }

  console.log(`driver_entries upserted: ${entriesToUpsert.length} rows`);

  // 3. Rebuild race_drivers for this race
  const { error: deleteError } = await supabase
    .from("race_drivers")
    .delete()
    .eq("race_id", raceId);

  if (deleteError) {
    console.error(
      `Error clearing race_drivers for race ${raceId}:`,
      deleteError,
    );
    return;
  }

  const { error: insertError } = await supabase
    .from("race_drivers")
    .insert(upsertedDrivers.map((d) => ({ race_id: raceId, driver_id: d.id })));

  if (insertError) {
    console.error(
      `Error inserting race_drivers for race ${raceId}:`,
      insertError,
    );
    return;
  }

  console.log(`race_drivers updated for race ${raceId}`);
  console.log("Drivers sync complete!");
}
