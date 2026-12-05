

export interface StandingsListItem {
    value: number;
    mainLabel: string;
    hexColor: string;
    position: number;
    previous_position: number;
    subLabel?: string;
}


export interface StandingsListProps {
    items: StandingsListItem[];
    valueSuffix: string;
    showRatingBar: boolean;
    showDelta: boolean;
    alwaysShowDecimal?: boolean;
    emptyStateText?: string;
}



export default function StandingsList({ items, valueSuffix, showRatingBar, showDelta, alwaysShowDecimal = false, emptyStateText = "No ratings yet" }: StandingsListProps) {
    // ▲  ▼ — 

    return (
        <div>
            {items.map((item, index) => {
                const positionChange = item.previous_position - item.position

                const positionChangeSymbol = positionChange > 0 ? "▲" : positionChange < 0 ? "▼" : "—"
                const positionChangeColor = positionChange > 0 ? "text-primary" : positionChange < 0 ? "text-destructive" : "text-muted-foreground"

                const positionChangeAsLabel = positionChange > 0 ? positionChange : positionChange < 0 ? Math.abs(positionChange) : ""

                const percentage = (item.value / 10) * 100;


                return (
                    <div key={index} className="flex items-center justify-between py-2 hover:bg-border -mx-4 px-4 border-b border-border last:border-b-0">
                        <div className="flex items-center gap-2 flex-1 min-w-0 mr-4">
                            <div className="flex items-center justify-center w-6.25">
                                <span className="text-muted-foreground">{item.position}</span>
                            </div>
                            <div className="flex gap-3 items-stretch flex-1 min-w-0">
                                <div className="w-1 rounded self-stretch" style={{ backgroundColor: item.hexColor }} />

                                <div className="flex flex-col justify-center min-h-11 flex-1 min-w-0">
                                    <span className="font-condensed font-bold leading-none text-lg">{item.mainLabel}</span>
                                    {item.subLabel && (
                                        <span className="text-muted-foreground text-sm mt-0.5 leading-none">{item.subLabel}</span>
                                    )}
                                    {showRatingBar && (
                                        <div className="w-full h-1 bg-[#3E4248] rounded mt-2">
                                            <div className="h-full rounded bg-primary" style={{ width: `${percentage}%` }} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between w-30 shrink-0">
                            <div className="flex items-center justify-center w-10 text-sm">
                                {showDelta && (
                                    <span className={`flex font-bold ${positionChangeColor}`}>
                                        {positionChangeSymbol} {positionChangeAsLabel}
                                    </span>
                                )}
                            </div>
                            <div className="flex gap-1 text-sm">
                                <span className="font-bold">
                                    {alwaysShowDecimal ? item.value.toFixed(1) : Number.isInteger(item.value) ? item.value : item.value.toFixed(1)}
                                </span>
                                <span className="text-muted-foreground">{valueSuffix}</span>
                            </div>
                        </div>
                    </div>

                )
            })}
            {items.length === 0 && (
                <div className="py-4 text-center text-muted-foreground">
                    {emptyStateText}
                </div>
            )}
        </div>
    )
}
