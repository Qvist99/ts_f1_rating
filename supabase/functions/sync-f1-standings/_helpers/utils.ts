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

const MIN_DRIVERS = 22;
const MIN_CONSTRUCTORS = 11;

const HOUR = 60 * 60 * 1000;

export function getRecheckInterval(msSinceRace: number): number | null {
  if (msSinceRace < 6 * HOUR) return 0; // every run (hourly)
  if (msSinceRace < 48 * HOUR) return 3 * HOUR;
  if (msSinceRace < 7 * 24 * HOUR) return 12 * HOUR;
  if (msSinceRace < 14 * 24 * HOUR) return 24 * HOUR;
  return null;
}

export const normalizeDrivers = (s: DriverStandingFromApi[]) =>
  s
    .map((d) => ({
      driver_number: d.driver_number,
      position_start: d.position_start,
      position_current: d.position_current,
      points_start: d.points_start,
      points_current: d.points_current,
    }))
    .sort((a, b) => a.driver_number - b.driver_number);

export const normalizeConstructors = (s: ConstructorStandingFromApi[]) =>
  s
    .map((c) => ({
      team_name: c.team_name,
      position_start: c.position_start,
      position_current: c.position_current,
      points_start: c.points_start,
      points_current: c.points_current,
    }))
    .sort((a, b) => a.team_name.localeCompare(b.team_name));

export function isDriverStandingsComplete(standings: DriverStandingFromApi[]) {
  if (standings.length < MIN_DRIVERS) return false;
  return standings.every(
    (s) =>
      s.points_current !== null &&
      s.position_current !== null &&
      s.position_start !== null &&
      s.driver_number !== null,
  );
}

export const sameData = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

export function isConstructorStandingsComplete(
  standings: ConstructorStandingFromApi[],
) {
  if (standings.length < MIN_CONSTRUCTORS) return false;
  return standings.every(
    (s) =>
      s.points_current !== null &&
      s.position_current !== null &&
      s.position_start !== null &&
      s.team_name !== null,
  );
}
