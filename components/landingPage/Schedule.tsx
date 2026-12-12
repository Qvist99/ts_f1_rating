"use client"

import { Races } from "@/lib/types"
import { useEffect, useRef } from 'react'
import { getCurrOrNextRace } from '@/lib/races/getCurrOrNextRace'
import { SectionLabel } from "@/components/landingPage/SectionLabel"

interface ScheduleProps {
    races: Races[] | null
    season: number
}

type RaceStatus = 'live' | 'rating' | 'upcoming' | 'done'

const STATUS_LABEL: Record<RaceStatus, string> = {
    live: ' · Live',
    rating: ' · Rating open',
    upcoming: ' · Next',
    done: '',
}



export function Schedule({ races, season }: ScheduleProps) {
    if (!races) return null

    const now = new Date()


    const containerRef = useRef<HTMLDivElement>(null)
    const highlightRef = useRef<HTMLDivElement>(null)

    const current = getCurrOrNextRace(races ?? null)

    useEffect(() => {
        const container = containerRef.current
        const card = highlightRef.current
        if (!container || !card) return

        const scrollTo = card.offsetLeft - (container.clientWidth / 2) + (card.clientWidth / 2)
        container.scrollLeft = Math.max(0, scrollTo)
    }, [])

    return (
        <section id="schedule" className="py-16 border-t px-gutter-landing">
            <SectionLabel>{season} Calendar</SectionLabel>
            <h2 className="font-condensed font-extrabold text-[clamp(1.6rem,2.5vw,2.4rem)] uppercase tracking-[-0.01em] leading-none">
                Race schedule
            </h2>

            <div ref={containerRef} className="flex gap-3.5 mt-8 overflow-x-auto pb-3 scrollbar-thin scrollbar-color-[rgba(255,255,255,0.08)_transparent]">
                {races.map((race) => {
                    const highlighted = race.round === current?.round
                    const status = getRaceStatus(race, now)

                    return (
                        <div
                            key={race.round}
                            ref={highlighted ? highlightRef : null}
                            className={`shrink-0 min-w-41.25 rounded-lg px-4.5 py-3.5 border transition-colors
                                ${highlighted
                                    ? 'border-primary bg-accent'
                                    : status === 'done'
                                        ? 'border-card-border bg-card opacity-50'
                                        : 'border-card-border bg-card hover:border-white/15'
                                }`}
                        >
                            <div className={`font-condensed text-[0.67rem] font-semibold tracking-widest uppercase mb-1
                                ${highlighted ? 'text-primary' : 'text-muted-foreground'}`}>
                                Round {race.round}{highlighted ? STATUS_LABEL[status] : ''}
                            </div>
                            <div className="font-condensed text-[0.95rem] font-bold uppercase tracking-[0.04em] mb-0.5">
                                {race.race_name}
                            </div>
                            <div className="text-[0.73rem] text-muted-foreground font-light">
                                {formatDate(race.date_start)} – {formatDate(race.date_end)}
                            </div>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}

function getRaceStatus(race: Races, now: Date): RaceStatus {
    const start = new Date(race.date_start)
    const end = new Date(race.date_end)
    const ratingEnd = new Date(end)
    ratingEnd.setDate(ratingEnd.getDate() + 2)

    if (start > now) return 'upcoming'
    if (end >= now) return 'live'
    if (ratingEnd >= now) return 'rating'
    return 'done'
}

const formatDate = (d: string) =>
    new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric' })
