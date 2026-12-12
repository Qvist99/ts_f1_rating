"use client"
import { DriverWithRatingsAndComments, RaceWithRatings } from "@/lib/types"
import { RatingButtons } from "@/components/ui/rate/RatingButtons"
import { useRating } from "@/lib/hooks/useRating"
import { useDriverComments, type OutlineState } from "@/lib/hooks/useDriverComments"
import { saveDriverComment } from "@/lib/supabase/actions/driverComments"
import { upsertDriverRating } from "@/lib/supabase/actions/driverRatings"
import { useState } from "react"
import { Button } from "@/components/ui/button"

const MAX_COMMENT_LENGTH = 110
const PRIORITY: OutlineState[] = ["error", "saving", "updating", "saved", "idle"]
const combineStates = (...states: OutlineState[]) =>
    PRIORITY.find((p) => states.includes(p)) ?? "idle"


export default function DriverGridCard({ driver, race, }: { driver: DriverWithRatingsAndComments, race: RaceWithRatings, }) {
    const driverEntry = driver.driver_entries[0]
    const [commentsOpen, setCommentsOpen] = useState(false)

    const { localRating, outlineState, handleRate } = useRating({
        initialRating: driver.driver_ratings?.[0]?.rating,
        onSave: async (val) => await upsertDriverRating(driver.id, race.id, race.meeting_key, val),
        type: "driver"
    })

    const comments = useDriverComments({
        initial: {
            positive: driver.driver_comments?.find((c) => c.type === "positive")?.text,
            negative: driver.driver_comments?.find((c) => c.type === "negative")?.text,
        },
        onSave: (type, text) => saveDriverComment(driver.id, race.id, type, text),
    })

    const outlineStateCombined = combineStates(outlineState, comments.outlineState)

    const outlineClass = {
        idle: localRating ? 'border-l-2 border-l-green-500 outline outline-border' : 'border-l-2 border-l-transparent outline outline-border',
        updating: 'border-l-2 border-l-transparent outline outline-amber-500/40 bg-amber-500/5',
        saving: 'border-l-2 border-l-transparent outline outline-amber-500/40 bg-amber-500/5',
        saved: 'border-l-2 border-l-transparent outline outline-green-500/30 bg-green-500/5',
        error: 'border-l-2 border-l-transparent outline outline-red-500/40 bg-red-500/5',
    }[outlineStateCombined]

    const hasPositive = !!comments.saved.positive
    const hasNegative = !!comments.saved.negative
    const toggleLabel = commentsOpen
        ? "Hide comments"
        : hasPositive || hasNegative ? "Edit comments" : "Add comments (optional)"


    return (
        <div className={`p-5 flex flex-col gap-4 bg-card transition-colors duration-200 ${outlineClass}`}>

            {/* Driver info */}
            <div className="flex justify-between items-start">
                <div className="flex flex-col gap-1">
                    <span className="text-xl font-condensed">{driver.first_name} {driver.last_name}</span>
                    <span className="text-xs text-muted-foreground">{driverEntry.team_name}</span>
                </div>
                <div className="w-0.75 min-h-13 rounded" style={{ background: `#${driverEntry.team_color}` }} />
            </div>

            {/* Rating */}
            <RatingButtons value={localRating} onChange={handleRate} type="driver" />

            {/* Comment toggle */}
            <button
                type="button"
                onClick={() => setCommentsOpen((o) => !o)}
                aria-expanded={commentsOpen}
                className="flex items-center justify-between border border-dashed border-border px-3 py-3 text-sm text-muted-foreground cursor-pointer hover:border-primary"
            >
                <span className="flex items-center gap-2">
                    {toggleLabel}
                    {comments.isDirty && (
                        <span className="size-1.5 rounded-full bg-amber-500" aria-label="Unsaved changes" />
                    )}
                </span>
                <span className="flex gap-1.5">
                    {hasPositive && <span className="text-positive">▲</span>}
                    {hasNegative && <span className="text-destructive">▼</span>}
                </span>
            </button>

            {/* Comments */}

            {commentsOpen && (
                <div className="flex flex-col gap-3">
                    {(["positive", "negative"] as const).map((type) => (
                        <div key={type} className="flex flex-col gap-1">
                            <div className="flex justify-between text-xs">
                                <span className={type === "positive" ? "text-positive" : "text-destructive"}>
                                    {type === "positive" ? "Positive" : "Negative"}
                                </span>
                                <span className="text-muted-foreground">
                                    {comments.draft[type].length}/{MAX_COMMENT_LENGTH}
                                </span>
                            </div>
                            <textarea
                                value={comments.draft[type]}
                                onChange={(e) => comments.setField(type, e.target.value)}
                                maxLength={MAX_COMMENT_LENGTH}
                                readOnly={comments.isSaving}
                                rows={3}
                                className={`border-l-2 ${type === "positive" ? "border-l-positive" : "border-l-destructive"} bg-background p-2 text-sm`}
                            />
                        </div>
                    ))}

                    {comments.isDirty && (
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                onClick={comments.discard}
                                disabled={comments.isSaving}
                                className="rounded px-3 py-1.5 text-xs font-medium text-background cursor-pointer"
                            >
                                Discard
                            </Button>
                            <Button type="button" onClick={comments.save} disabled={comments.isSaving} className="rounded bg-primary px-3 py-1.5 text-xs font-semibold text-background cursor-pointer">
                                {comments.isSaving ? "Saving..." : "Save comments"}
                            </Button>
                        </div>
                    )}
                </div>
            )}

        </div>
    )
}

