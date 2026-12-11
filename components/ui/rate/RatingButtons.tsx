type RatingButtonsProps = {
    value: number | undefined
    onChange: (val: number) => void
    type: 'driver' | 'race'
}

export function RatingButtons({
    value,
    onChange,
    type,
}: RatingButtonsProps) {

    const ratingDisplay = (
        <span
            className={`text-3xl font-medium leading-none shrink-0 ${value ? 'text-text-primary' : ''
                }`}
        >
            {value ? (
                <>
                    {value}
                    <span className="text-base leading-none text-muted-foreground font-normal">
                        /10
                    </span>
                </>
            ) : (
                '—'
            )}
        </span>
    )

    const buttonGrid = (
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 flex-1">
            {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                <button
                    key={n}
                    onClick={() => onChange(n)}
                    className={`py-2 rounded text-sm font-medium transition-colors duration-100 cursor-pointer
                        ${value === n
                            ? 'bg-primary text-background border border-primary'
                            : 'bg-background border border-card-border text-muted-foreground hover:text-foreground hover:border-muted-foreground'
                        }`}
                >
                    {n}
                </button>
            ))}
        </div>
    )

    if (type === 'driver') {
        return (
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-end">
                    <span className="text-xs text-muted-foreground">
                        Your rating
                    </span>

                    {ratingDisplay}
                </div>

                {buttonGrid}
            </div>
        )
    }

    return (
        <div className="flex items-center gap-4 flex-1">
            {ratingDisplay}
            {buttonGrid}
        </div>
    )
}