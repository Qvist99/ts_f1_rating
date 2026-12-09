import "server-only";
import tracks from "@/data/tracks.json";

const TRACKS = tracks as Record<string, string>;

/** Returns the SVG path for a circuit, or null if we don't have one. */
export function getTrack(
    circuitKey: number | string | null | undefined,
): string | null {
    if (circuitKey == null) return null;
    return TRACKS[String(circuitKey)] ?? null;
}
