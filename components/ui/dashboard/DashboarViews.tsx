'use client'
import { Flag, TextAlignJustifyStart, Star } from "lucide-react"
import { useSyncExternalStore, type ReactNode } from 'react'

const VIEWS = ['race', 'standings', 'spotlight'] as const
type View = (typeof VIEWS)[number]

function subscribe(cb: () => void) {
    window.addEventListener('hashchange', cb)
    return () => window.removeEventListener('hashchange', cb)
}
const getSnapshot = () => window.location.hash.slice(1)
const getServerSnapshot = () => '' // server and first hydration render fall back to "race"

export function DashboardViews({ children }: { children: ReactNode }) {
    const hash = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
    const active: View = VIEWS.includes(hash as View) ? (hash as View) : 'race'

    return (
        <div
            data-active={active}
            className="group/dash max-md:pb-[calc(4rem+env(safe-area-inset-bottom))]"
        >
            {children}
            <MobileBottomNav active={active} />
        </div>
    )
}

const NAV = [
    { label: 'Race', href: '#race', view: 'race' },
    { label: 'Standings', href: '#standings', view: 'standings' },
    { label: 'Spotlight', href: '#spotlight', view: 'spotlight' },
] as const

function MobileBottomNav({ active }: { active: View }) {
    return (
        <nav
            aria-label="Sections"
            className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
        >
            {NAV.map((item) => {
                const isActive = 'view' in item && item.view === active
                return (
                    <a
                        key={item.label}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs ${isActive ? 'text-primary' : 'text-muted-foreground'
                            }`}
                    >
                        {item.view === 'race' && <Flag className="h-4 w-4" />}
                        {item.view === 'standings' && <TextAlignJustifyStart className="h-4 w-4" />}
                        {item.view === 'spotlight' && <Star className="h-4 w-4" />}
                        {item.label}
                    </a>
                )
            })}
        </nav>
    )
}