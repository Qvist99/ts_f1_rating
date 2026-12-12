import Slider from "@/components/ui/dashboard/Slider"
import { DriverWithCommentsAndStats } from "@/lib/types"
import { shuffleArray } from "@/lib/utils";

interface FanCommentsCardProps {
    driver: DriverWithCommentsAndStats & {
        best_race: {
            race_name: string;
            round: number;
            date_end: string;
        } | null;
    };
}

export default function FanCommentsCard({ driver }: FanCommentsCardProps) {
    const commentsPerSlide = 3;

    const positiveComments = driver.driver_comments.filter(comment => comment.type === "positive");
    const negativeComments = driver.driver_comments.filter(comment => comment.type === "negative");

    // randomize the comments into a new array so we can show different comments each time
    const tagged = [
        ...positiveComments.map(comment => ({ comment, type: "positive" as const })),
        ...negativeComments.map(comment => ({ comment, type: "negative" as const })),
    ];

    const randomizedComments = shuffleArray(tagged);

    const slidePages = [];

    for (let i = 0; i < randomizedComments.length; i += commentsPerSlide) {
        slidePages.push(randomizedComments.slice(i, i + commentsPerSlide));
    }

    const SLOT = 'grid-rows-[repeat(3,5.5rem)]'

    return (
        <div className="flex h-full flex-col gap-2 px-4 py-4">
            <p className="shrink-0 font-condensed text-xl">Fan Comments</p>

            <div className="min-h-0 flex-1">
                <Slider
                    pages={(slidePages.length ? slidePages : [[]]).map((comments, index) => (
                        <div key={index} className={`grid content-start gap-2 ${SLOT}`}>
                            {comments.length === 0 ? (
                                <p className="row-span-3 py-6 text-center text-sm text-muted-foreground">
                                    No comments yet
                                </p>
                            ) : (
                                comments.map((c, idx) => (
                                    <Comment key={idx} comment={c.comment} />
                                ))
                            )}
                        </div>
                    ))}
                />
            </div>
        </div>
    )
}



function Comment({ comment }: {
    comment: {
        text: string;
        type: "positive" | "negative";
        updated_at: string;
        profiles: { display_name: string | null } | null;
        races: { race_name: string } | null;
    };
}) {
    const alternateHex = comment.type === "positive" ? "#19f58c" : "#ff4d5e";
    const year = new Date(comment.updated_at).getFullYear();
    const raceNameWithShortGp = comment.races?.race_name.replace("Grand Prix", "GP").trim();

    return (
        <div className="flex flex-col justify-between border-l-4 min-h-20 max-h-27 px-2 py-1 bg-accent" style={{ borderColor: alternateHex }} >
            <div>

                <div className="flex gap-2 items-center text-xs" style={{ color: alternateHex }}>
                    {comment.type === "positive" ?
                        <>
                            <p>Positive</p>
                        </>
                        :
                        <>
                            <p>Negative</p>
                        </>
                    }
                </div>
                {/* Replace title in future with actual tooltip */}
                <p className="text-xs text-text-primary font-medium line-clamp-2" title={comment.text}>{comment.text}</p>
            </div>

            <p className="text-xs text-muted-foreground">{comment.profiles?.display_name || "Unknown User"} - {raceNameWithShortGp ?? ""} {year}</p>
        </div>
    )
}

