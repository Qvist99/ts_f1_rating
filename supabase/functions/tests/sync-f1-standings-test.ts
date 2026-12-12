import { assertEquals } from "jsr:@std/assert@1";

import {
    getRecheckInterval,
    isConstructorStandingsComplete,
    isDriverStandingsComplete,
    normalizeConstructors,
    normalizeDrivers,
} from "../sync-f1-standings/_helpers/utils.ts";

import type {
    ConstructorStandingFromApi,
    DriverStandingFromApi,
} from "../sync-f1-standings/_helpers/utils.ts";

const makeDriver = (
    overrides: Partial<DriverStandingFromApi> = {},
): DriverStandingFromApi => ({
    meeting_key: 1285,
    session_key: 11286,
    driver_number: 1,
    position_start: 1,
    position_current: 1,
    points_start: 100,
    points_current: 125,
    ...overrides,
});

const makeConstructor = (
    overrides: Partial<ConstructorStandingFromApi> = {},
): ConstructorStandingFromApi => ({
    meeting_key: 1285,
    session_key: 11286,
    team_name: "Red Bull Racing",
    position_start: 1,
    position_current: 1,
    points_start: 100,
    points_current: 125,
    ...overrides,
});

const makeDrivers = (
    count: number,
    overrides: Partial<DriverStandingFromApi> = {},
) => Array.from(
    { length: count },
    (_, i) => makeDriver({ driver_number: i + 1, ...overrides }),
);

const makeConstructors = (
    count: number,
    overrides: Partial<ConstructorStandingFromApi> = {},
) => Array.from(
    { length: count },
    (_, i) => makeConstructor({ team_name: `Team ${i + 1}`, ...overrides }),
);

Deno.test("isDriverStandingsComplete: returns false for empty array", () => {
    assertEquals(isDriverStandingsComplete([]), false);
});

Deno.test("isDriverStandingsComplete: returns false when fewer than 22 drivers", () => {
    assertEquals(isDriverStandingsComplete(makeDrivers(21)), false);
});

Deno.test("isDriverStandingsComplete: returns true for 22 complete drivers", () => {
    assertEquals(isDriverStandingsComplete(makeDrivers(22)), true);
});

Deno.test("isDriverStandingsComplete: returns true for more than 22 drivers", () => {
    assertEquals(isDriverStandingsComplete(makeDrivers(23)), true);
});

Deno.test("isDriverStandingsComplete: returns false when position_current is null", () => {
    assertEquals(
        isDriverStandingsComplete(
            makeDrivers(22, { position_current: null as any }),
        ),
        false,
    );
});

Deno.test("isDriverStandingsComplete: returns false when position_start is null", () => {
    assertEquals(
        isDriverStandingsComplete(
            makeDrivers(22, { position_start: null as any }),
        ),
        false,
    );
});

Deno.test("isDriverStandingsComplete: returns false when points_current is null", () => {
    assertEquals(
        isDriverStandingsComplete(
            makeDrivers(22, { points_current: null as any }),
        ),
        false,
    );
});

Deno.test("isDriverStandingsComplete: returns false when driver_number is null", () => {
    assertEquals(
        isDriverStandingsComplete(
            makeDrivers(22, { driver_number: null as any }),
        ),
        false,
    );
});

// ─── Constructor standings tests ──────────────────────────────────────────────

Deno.test("isConstructorStandingsComplete: returns false for empty array", () => {
    assertEquals(isConstructorStandingsComplete([]), false);
});

Deno.test("isConstructorStandingsComplete: returns false when fewer than 11 constructors", () => {
    assertEquals(isConstructorStandingsComplete(makeConstructors(10)), false);
});

Deno.test("isConstructorStandingsComplete: returns true for 11 complete constructors", () => {
    assertEquals(isConstructorStandingsComplete(makeConstructors(11)), true);
});

Deno.test("isConstructorStandingsComplete: returns false when position_current is null", () => {
    assertEquals(
        isConstructorStandingsComplete(
            makeConstructors(11, { position_current: null as any }),
        ),
        false,
    );
});

Deno.test("isConstructorStandingsComplete: returns false when position_start is null", () => {
    assertEquals(
        isConstructorStandingsComplete(
            makeConstructors(11, { position_start: null as any }),
        ),
        false,
    );
});

Deno.test("isConstructorStandingsComplete: returns false when points_current is null", () => {
    assertEquals(
        isConstructorStandingsComplete(
            makeConstructors(11, { points_current: null as any }),
        ),
        false,
    );
});

Deno.test("isConstructorStandingsComplete: returns false when team_name is null", () => {
    assertEquals(
        isConstructorStandingsComplete(
            makeConstructors(11, { team_name: null as any }),
        ),
        false,
    );
});

// ─── getRecheckInterval tests ─────────────────────────────────────────────────

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

Deno.test("getRecheckInterval: checks on every run right after the race", () => {
    assertEquals(getRecheckInterval(0), 0);
    assertEquals(getRecheckInterval(HOUR), 0);
});

Deno.test("getRecheckInterval: first tier ends just before 6 hours", () => {
    assertEquals(getRecheckInterval(6 * HOUR - 1), 0);
});

Deno.test("getRecheckInterval: 3 hour tier from 6 to 48 hours", () => {
    assertEquals(getRecheckInterval(6 * HOUR), 3 * HOUR);
    assertEquals(getRecheckInterval(24 * HOUR), 3 * HOUR);
    assertEquals(getRecheckInterval(48 * HOUR - 1), 3 * HOUR);
});

Deno.test("getRecheckInterval: 12 hour tier from 48 hours to 7 days", () => {
    assertEquals(getRecheckInterval(48 * HOUR), 12 * HOUR);
    assertEquals(getRecheckInterval(7 * DAY - 1), 12 * HOUR);
});

Deno.test("getRecheckInterval: 24 hour tier from 7 to 14 days", () => {
    assertEquals(getRecheckInterval(7 * DAY), 24 * HOUR);
    assertEquals(getRecheckInterval(14 * DAY - 1), 24 * HOUR);
});

Deno.test("getRecheckInterval: returns null after 14 days", () => {
    assertEquals(getRecheckInterval(14 * DAY), null);
    assertEquals(getRecheckInterval(60 * DAY), null);
});

// ─── normalizeDrivers tests ───────────────────────────────────────────────────

Deno.test("normalizeDrivers: returns empty array for empty input", () => {
    assertEquals(normalizeDrivers([]), []);
});

Deno.test("normalizeDrivers: sorts by driver_number", () => {
    const input = [
        makeDriver({ driver_number: 44 }),
        makeDriver({ driver_number: 1 }),
        makeDriver({ driver_number: 16 }),
    ];
    assertEquals(
        normalizeDrivers(input).map((d) => d.driver_number),
        [1, 16, 44],
    );
});

Deno.test("normalizeDrivers: strips meeting_key and session_key", () => {
    const [result] = normalizeDrivers([makeDriver()]);
    assertEquals(Object.keys(result).sort(), [
        "driver_number",
        "points_current",
        "points_start",
        "position_current",
        "position_start",
    ]);
});

Deno.test("normalizeDrivers: same data in different order gives identical output", () => {
    const a = makeDrivers(22);
    const b = [...a].reverse();
    assertEquals(
        JSON.stringify(normalizeDrivers(a)),
        JSON.stringify(normalizeDrivers(b)),
    );
});

Deno.test("normalizeDrivers: ignores a different session_key", () => {
    const a = makeDrivers(22, { session_key: 1 });
    const b = makeDrivers(22, { session_key: 2 });
    assertEquals(
        JSON.stringify(normalizeDrivers(a)),
        JSON.stringify(normalizeDrivers(b)),
    );
});

Deno.test("normalizeDrivers: detects a points change", () => {
    const a = makeDrivers(22);
    const b = makeDrivers(22);
    b[5] = makeDriver({ driver_number: 6, points_current: 124 });
    assertEquals(
        JSON.stringify(normalizeDrivers(a)) ===
            JSON.stringify(normalizeDrivers(b)),
        false,
    );
});

Deno.test("normalizeDrivers: detects a position change", () => {
    const a = makeDrivers(22);
    const b = makeDrivers(22);
    b[0] = makeDriver({ driver_number: 1, position_current: 2 });
    assertEquals(
        JSON.stringify(normalizeDrivers(a)) ===
            JSON.stringify(normalizeDrivers(b)),
        false,
    );
});

Deno.test("normalizeDrivers: ignores JSON key order from the database", () => {
    // jsonb doesn't preserve key order, so stored data may be shaped differently
    const fromDb = [{
        points_current: 125,
        driver_number: 1,
        position_current: 1,
        points_start: 100,
        position_start: 1,
    }] as DriverStandingFromApi[];
    assertEquals(
        JSON.stringify(normalizeDrivers(fromDb)),
        JSON.stringify(normalizeDrivers([makeDriver()])),
    );
});

Deno.test("normalizeDrivers: does not mutate the input array", () => {
    const input = [
        makeDriver({ driver_number: 44 }),
        makeDriver({ driver_number: 1 }),
    ];
    normalizeDrivers(input);
    assertEquals(input.map((d) => d.driver_number), [44, 1]);
});

// ─── normalizeConstructors tests ──────────────────────────────────────────────

Deno.test("normalizeConstructors: returns empty array for empty input", () => {
    assertEquals(normalizeConstructors([]), []);
});

Deno.test("normalizeConstructors: sorts by team_name", () => {
    const input = [
        makeConstructor({ team_name: "Red Bull Racing" }),
        makeConstructor({ team_name: "Alpine" }),
        makeConstructor({ team_name: "Ferrari" }),
    ];
    assertEquals(
        normalizeConstructors(input).map((c) => c.team_name),
        ["Alpine", "Ferrari", "Red Bull Racing"],
    );
});

Deno.test("normalizeConstructors: strips meeting_key and session_key", () => {
    const [result] = normalizeConstructors([makeConstructor()]);
    assertEquals(Object.keys(result).sort(), [
        "points_current",
        "points_start",
        "position_current",
        "position_start",
        "team_name",
    ]);
});

Deno.test("normalizeConstructors: same data in different order gives identical output", () => {
    const a = makeConstructors(11);
    const b = [...a].reverse();
    assertEquals(
        JSON.stringify(normalizeConstructors(a)),
        JSON.stringify(normalizeConstructors(b)),
    );
});

Deno.test("normalizeConstructors: detects a points change", () => {
    const a = makeConstructors(11);
    const b = makeConstructors(11);
    b[3] = makeConstructor({ team_name: "Team 4", points_current: 126 });
    assertEquals(
        JSON.stringify(normalizeConstructors(a)) ===
            JSON.stringify(normalizeConstructors(b)),
        false,
    );
});

Deno.test("normalizeConstructors: does not mutate the input array", () => {
    const input = [
        makeConstructor({ team_name: "Red Bull Racing" }),
        makeConstructor({ team_name: "Alpine" }),
    ];
    normalizeConstructors(input);
    assertEquals(input.map((c) => c.team_name), [
        "Red Bull Racing",
        "Alpine",
    ]);
});
