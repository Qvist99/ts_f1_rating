import Link from 'next/link'


export default function Navbar() {

    return (
        <nav className="flex items-center justify-between h-15 fixed top-0 left-0 right-0 z-50  backdrop-blur-xl px-gutter-landing">
            <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse shrink-0" />
                <Link href="#hero" className="font-condensed font-bold text-2xl text-primary tracking-[0.04em] uppercase">
                    F1 Ratings
                </Link>
            </div>

            <div className="flex items-center gap-8">
                <Link
                    href="/dashboard"
                    className="font-condensed text-[0.78rem] font-semibold tracking-wider uppercase text-background bg-primary py-1.75 px-4.5 rounded-[3px] hover:bg-primary/80 transition-colors"
                >
                    Open App
                </Link>
            </div>
        </nav>
    )
}