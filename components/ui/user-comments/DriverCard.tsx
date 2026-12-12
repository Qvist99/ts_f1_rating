"use client"
import { useState, useEffect, useRef, useCallback } from "react"
import { createClient } from "@/lib/supabase/client";
import CommentsModal from "./CommentsModal"
import { ArrowUp, ArrowDown, Star, ChevronDown, ChevronUp } from "lucide-react";
import { Comment, DriverWithStats } from "@/lib/types";
import { UserProfile } from "@/lib/types";
import CommentColumnsSkeleton from "./CommentColumnsSkeleton"
import { DriverInitials } from "@/components/ui/DriverInitials"

interface DriverCardProps {
    driver: DriverWithStats;
    isExpanded: boolean;
    onToggle: () => void;
    user?: UserProfile | null;
}

const ratingColor = (r: number | null) => {
    if (!r) return "text-muted-foreground"
    if (r >= 7.5) return "text-primary"
    if (r >= 5) return "text-warning"
    return "text-destructive"
}

interface CommentWithRelations extends Comment {
    races: { race_name: string } | null;
    profiles: { display_name: string | null } | null;
}


export default function DriverCard({ driver, isExpanded, onToggle, user }: DriverCardProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [comments, setComments] = useState<CommentWithRelations[]>([]);
    const [myComments, setMyComments] = useState<CommentWithRelations[]>([]);
    const [fetched, setFetched] = useState(false);
    const fetchingRef = useRef(false);

    const supabase = createClient();

    const stats = driver.driver_stats || []
    const posComments = comments.filter(c => c.type === "positive");
    const negComments = comments.filter(c => c.type === "negative");
    const myPosComments = myComments.filter(c => c.type === "positive");
    const myNegComments = myComments.filter(c => c.type === "negative");



    const posCount = fetched
        ? comments.filter(c => c.type === "positive").length + myPosComments.length
        : stats.positive_comments ?? 0

    const negCount = fetched
        ? comments.filter(c => c.type === "negative").length + myNegComments.length
        : stats.negative_comments ?? 0

    const totalCount = fetched
        ? comments.length + myComments.length
        : stats.total_comments ?? 0

    const myCommentsCount = fetched ? myComments.length
        : stats.my_comments ?? 0



    const fetchComments = useCallback(async () => {
        if (fetchingRef.current || fetched) return;
        fetchingRef.current = true;
        setLoading(true);

        const { data, error } = await supabase
            .from("driver_comments")
            .select("*, races(race_name), profiles(display_name)")
            .eq("driver_id", driver.drivers.id);

        if (error) {
            console.error("Error fetching comments:", error);
            setLoading(false);
            fetchingRef.current = false;
            return;
        }

        const myCommentsData = data.filter(c => c.user_id === user?.id);
        const commentsData = data.filter(c => c.user_id !== user?.id);

        setComments(commentsData);
        setMyComments(myCommentsData);
        setFetched(true);
        setLoading(false);
        fetchingRef.current = false;

    }, [driver.drivers.id, user, fetched, supabase])


    //fallback: We still fetch in expand if hover never fired.
    useEffect(() => {
        if (isExpanded && !fetched) {
            fetchComments();
        }
    }, [isExpanded, fetched, fetchComments]);

    return (
        <div className="flex flex-col border-b border-border">
            <div
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 gap-y-2 py-4 w-full items-center cursor-pointer hover:text-primary sm:flex sm:justify-between"
                onClick={onToggle}
                onMouseEnter={fetchComments}
                onFocus={fetchComments}
            >
                <div className="contents sm:flex sm:items-center sm:gap-4">
                    <DriverInitials driverInitials={`${driver.drivers.first_name[0]}${driver.drivers.last_name[0]}`} teamColor={driver.team_color} className="h-11 w-11 sm:h-12.5 sm:w-12.5" />

                    <div className="flex flex-col min-w-0">
                        <p className="font-condensed text-xl mt-1">{driver.drivers.first_name} {driver.drivers.last_name}</p>
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full mt-0.5" style={{ backgroundColor: `#${driver.team_color}` }}></div>
                            <p className="text-xs text-muted-foreground">{driver.team_name} · #{driver.driver_number}</p>
                        </div>
                    </div>
                </div>

                <div className="contents sm:flex sm:items-center sm:gap-6">
                    <div className="flex flex-wrap gap-2 col-start-2 col-span-2 row-start-2 empty:hidden">
                        <CommentTag type="positive" ammount={posCount} />
                        <CommentTag type="negative" ammount={negCount} />
                        <CommentTag type="myComments" ammount={myCommentsCount} />
                    </div>

                    <div className="flex gap-2 items-center col-start-3 row-start-1">
                        <AverageRating rating={stats.avg_rating_season} />

                        <span>
                            {isExpanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                        </span>
                    </div>
                </div>
            </div>

            {isExpanded && (
                <div className="bg-card border rounded my-3">
                    <div className="topbar bg-card-bg p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4 w-full">
                            <div className="flex flex-col">
                                <p className={`font-condensed text-3xl ${ratingColor(stats.avg_rating_season)}`}>{stats.avg_rating_season ? stats.avg_rating_season.toFixed(1) : "N/A"}</p>
                                <p className="text-muted-foreground text-xs">AVG RATING</p>
                            </div>
                            <div className="flex flex-col">
                                <p className="font-condensed text-3xl">
                                    {totalCount}
                                </p>
                                <p className="text-muted-foreground text-xs">COMMENTS</p>
                            </div>
                        </div>
                    </div>


                    {loading ? (
                        <CommentColumnsSkeleton />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2" style={{ minHeight: 260 }}>
                            <CommentColumn
                                type="positive"
                                comments={[...myPosComments.map(c => ({ ...c, isYou: true })), ...posComments.map(c => ({ ...c, isYou: false }))]}
                                count={posCount}
                            />
                            <CommentColumn
                                type="negative"
                                comments={[...myNegComments.map(c => ({ ...c, isYou: true })), ...negComments.map(c => ({ ...c, isYou: false }))]}
                                count={negCount}
                            />
                        </div>
                    )}

                </div>
            )}

            {/* {modalOpen && <CommentsModal driver={driver} onClose={() => setModalOpen(false)} myPositive={myPosComments} myNegative={myNegComments} onSave={(updated) => {
                setMyComments(updated)
                setModalOpen(false)
            }}

            />} */}

        </div>
    )
}

function CommentColumn({ type, comments, count }: {
    type: "positive" | "negative"
    comments: (CommentWithRelations & { isYou: boolean })[]
    count: number

}) {
    const isPos = type === "positive"

    /* 
    const year = new Date(comment.updated_at).getFullYear();
    const raceNameWithShortGp = comment.races?.race_name.replace("Grand Prix", "GP").trim();
    const user = comment.profiles?.display_name;
    */
    const findCommentDetails = (comment: CommentWithRelations) => {
        const year = new Date(comment.updated_at).getFullYear();
        const raceNameWithShortGp = comment.races?.race_name.replace("Grand Prix", "GP").trim();
        const user = comment.profiles?.display_name;
        return { year, raceNameWithShortGp, user };
    }

    return (
        <div className={`flex flex-col border-t ${isPos ? "border-r" : ""}`}>
            <div className={`flex items-center gap-2 px-4 py-2.75 border-b  text-xs font-semibold tracking-widest uppercase  ${isPos ? "text-positive" : "text-destructive"}`}>
                <div className="flex items-center gap-2">
                    {isPos ? "Positive" : "Negative"}
                </div>
                <span className="ml-auto text-sm opacity-70">{count}</span>
            </div>
            <div className="flex-1 overflow-y-auto max-h-80 [&::-webkit-scrollbar]:w-0.75 [&::-webkit-scrollbar-thumb]:bg-[#3a3835] [&::-webkit-scrollbar-thumb]:rounded-sm [&::-webkit-scrollbar-track]:bg-transparent">
                {comments.length === 0 ? (
                    <div className="p-8 text-xs text-muted-foreground italic text-center">
                        No {isPos ? "positive" : "negative"} comments yet.
                    </div>
                ) : (
                    comments.map(c => (
                        <div key={c.id} className={`relative px-4 py-2.5 border-b border-l-3 last:border-b-0 text-[13px] leading-relaxed ${isPos ? "border-l-positive" : "border-l-destructive"}`}>
                            <div className="mb-1.5">{c.text}</div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">

                                {(() => {
                                    const { year, raceNameWithShortGp, user } = findCommentDetails(c);
                                    return (
                                        <>
                                            {c.isYou ?
                                                <span className="text-primary bg-primary/10 px-2 py-0.5 font-semibold text-xs">
                                                    You  {!raceNameWithShortGp && year && ` · ${year}`}
                                                </span> :
                                                <span>
                                                    {user} {/* Show year here if no raceNameWithShortGp */}
                                                    {!raceNameWithShortGp && year && `- ${year}`}
                                                </span>}

                                            {raceNameWithShortGp && (
                                                <span className="">
                                                    - {raceNameWithShortGp}  {year}
                                                </span>
                                            )}
                                        </>
                                    )
                                })()}

                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}





function CommentTag({ type, ammount }: { type: "positive" | "negative" | "myComments", ammount: number | null }) {

    const color = type === "positive" ? "bg-positive/10 text-positive border border-positive" : type === "negative" ? "bg-destructive/10 text-destructive border border-destructive " : "bg-primary/10 text-primary border border-primary"


    return (
        <div className={`flex items-center gap-1 px-2 py-0.5 rounded ${color} h-6 min-w-10`}>
            {type === "positive" ? <ArrowUp className="w-3 h-3" /> : type === "negative" ? <ArrowDown className="w-3 h-3" /> : <Star className="w-3 h-3 " />}
            <p className="text-xs">{ammount ?? 0}</p>
            {type === "myComments" && <span className="text-sm">by you</span>}
        </div>
    )
}


function AverageRating({ rating }: { rating: number | null }) {
    return (
        <div className={`flex flex-col justify-center items-end gap-1 px-2 py-0.5 rounded`}>
            <p className={` text-3xl leading-none font-condensed ${ratingColor(rating)}`}>{rating ? rating.toFixed(1) : "N/A"}</p>
            <p className="text-xs text-muted-foreground leading-none">Avg rating</p>
        </div>
    )
}