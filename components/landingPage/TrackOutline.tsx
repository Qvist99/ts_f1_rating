const VIEWBOX = "0 0 600 400"

export function TrackOutline({ d }: { d: string }) {
    const [, sx, sy] = d.match(/^M([\d.]+) ([\d.]+)/) ?? []
    return (
        <svg viewBox={VIEWBOX} fill="none" aria-hidden="true" className="h-auto w-full">
            <path d={d} className="stroke-border" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
            <path
                d={d}
                pathLength={100}
                className="track-draw stroke-primary"
                strokeWidth={3}
                strokeLinejoin="round"
                strokeLinecap="round"
            />
            {sx && <circle cx={sx} cy={sy} r={7} className="fill-primary" />}
        </svg>
    )
}