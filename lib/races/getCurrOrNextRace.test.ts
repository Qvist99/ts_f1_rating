import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Races, RaceSession } from "@/lib/types";
import { getCurrOrNextRace } from "@/lib/races/getCurrOrNextRace";

function makeSession(overrides: Partial<RaceSession> = {}): RaceSession {
    return {
        date_start: "2025-06-15T10:00:00Z",
        date_end: "2025-06-15T11:00:00Z",
        is_cancelled: false,
        session_name: "Race",
        session_type: "Race",
        session_key: "session-1",
        ...overrides,
    };
}

function makeRace(overrides: Partial<Races> = {}): Races {
    return {
        circuit_image_url: "https://example.com/circuit.jpg",
        circuit_key: 63,
        circuit_name: "Test Circuit",
        country_flag_url: "https://example.com/flag.png",
        country_name: "Testland",
        date_end: "2025-06-15T16:00:00Z",
        date_start: "2025-06-15T13:00:00Z",
        id: "race-1",
        is_cancelled: false,
        meeting_key: 1,
        race_location: "Test City",
        race_name: "Test Grand Prix",
        race_official_name: "Formula 1 Test Grand Prix 2025",
        round: 1,
        sessions: [makeSession()],
        season: 2025,
        ...overrides,
    };
}

describe("getCurrOrNextRace", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2025-06-15T12:00:00Z"));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should return null when races is null", () => {
        expect(getCurrOrNextRace(null)).toBeNull();
    });

    it("should return null when races is empty", () => {
        expect(getCurrOrNextRace([])).toBeNull();
    });

    it("should return the upcoming race", () => {
        const race = makeRace({
            date_start: "2025-06-20T13:00:00Z",
            date_end: "2025-06-20T16:00:00Z",
        });

        expect(getCurrOrNextRace([race])).toEqual(race);
    });

    it("should return the current race when race weekend is live", () => {
        const race = makeRace({
            date_start: "2025-06-15T10:00:00Z",
            date_end: "2025-06-15T16:00:00Z",
        });

        expect(getCurrOrNextRace([race])).toEqual(race);
    });

    it("should return the race during the rating period", () => {
        const race = makeRace({
            date_start: "2025-06-13T10:00:00Z",
            date_end: "2025-06-14T16:00:00Z",
        });

        expect(getCurrOrNextRace([race])).toEqual(race);
    });

    it("should return null after the rating period has expired", () => {
        vi.setSystemTime(new Date("2025-06-18T16:00:01Z"));

        const race = makeRace({
            date_start: "2025-06-13T10:00:00Z",
            date_end: "2025-06-14T16:00:00Z",
        });

        expect(getCurrOrNextRace([race])).toBeNull();
    });

    it("should still return the race at the exact end of the rating period", () => {
        vi.setSystemTime(new Date("2025-06-17T16:00:00Z"));

        const race = makeRace({
            date_start: "2025-06-13T10:00:00Z",
            date_end: "2025-06-15T16:00:00Z",
        });

        expect(getCurrOrNextRace([race])).toEqual(race);
    });

    it("should return the next race when the previous race's rating period has expired", () => {
        vi.setSystemTime(new Date("2025-06-20T12:00:00Z"));

        const previousRace = makeRace({
            id: "race-1",
            date_start: "2025-06-10T10:00:00Z",
            date_end: "2025-06-15T16:00:00Z",
        });

        const nextRace = makeRace({
            id: "race-2",
            date_start: "2025-06-25T10:00:00Z",
            date_end: "2025-06-25T16:00:00Z",
        });

        expect(getCurrOrNextRace([previousRace, nextRace])).toEqual(nextRace);
    });

    it("should return the first matching race when multiple races are available", () => {
        const firstRace = makeRace({
            id: "race-1",
            date_start: "2025-06-20T10:00:00Z",
            date_end: "2025-06-20T16:00:00Z",
        });

        const secondRace = makeRace({
            id: "race-2",
            date_start: "2025-06-25T10:00:00Z",
            date_end: "2025-06-25T16:00:00Z",
        });

        expect(getCurrOrNextRace([firstRace, secondRace])).toEqual(firstRace);
    });
});
