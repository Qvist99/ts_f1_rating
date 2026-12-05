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


    return (
        <div className="py-4 px-4 flex flex-col h-full gap-2">
            <div>
                <p className="text-xl font-condensed">Fan Comments</p>
            </div>

            <div className="h-full">
                <Slider
                    pages={slidePages.map((comments, index) => (
                        <div key={index} className="flex flex-col gap-2 ">
                            {comments.map((c, idx) => (
                                <Comment key={idx} comment={c.comment.text} type={c.type} />
                            ))}
                        </div>
                    ))}
                />
            </div>
        </div>
    )
}



function Comment({ comment, type }: { comment: string; type: "positive" | "negative" }) {
    const alternateHex = type === "positive" ? "#19f58c" : "#ff4d5e";

    return (
        <div className="flex flex-col justify-between border-l-4 min-h-20 max-h-27 px-2 py-1 bg-accent" style={{ borderColor: alternateHex }} >
            <div>

                <div className="flex gap-2 items-center text-xs" style={{ color: alternateHex }}>
                    {type === "positive" ?
                        <>
                            <p>Positive</p>
                        </>
                        :
                        <>
                            <p>Negative</p>
                        </>
                    }
                </div>
                <p className="text-xs text-text-primary font-medium">{comment}</p>
            </div>
            {/* Placeholder until we have rewritten the comment functionality */}
            <p className="text-xs text-muted-foreground">user - Las Vegas 2026</p>
        </div>
    )
}

