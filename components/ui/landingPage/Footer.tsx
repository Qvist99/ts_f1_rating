import Link from 'next/link'
import { Link as LinkIcon } from 'lucide-react'


export default function Footer({ currYear }: { currYear: number }) {
    return (
        <footer className="flex flex-col gap-6 border-t py-7 px-gutter-landing md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-1.5">
                <p className="text-[0.78rem] text-muted-foreground">
                    © {currYear} F1 Ratings. Not affiliated with Formula 1 or FOM.
                </p>
                <div className="flex items-start gap-1.5 text-[0.75rem] text-muted-foreground">
                    <LinkIcon className="mt-0.5 h-3 w-3 shrink-0 opacity-50" />
                    <p>
                        Race data powered by{' '}
                        <Link
                            href="https://openf1.org"
                            target="_blank"
                            rel="noopener"
                            className="border-b border-muted-foreground transition-colors hover:text-foreground hover:border-foreground"
                        >
                            OpenF1
                        </Link>
                        {' '}— open-source F1 data for everyone.
                    </p>
                </div>
            </div>
            <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
                <Link href="/policy" className="text-[0.78rem] text-muted-foreground transition-colors hover:text-foreground">Privacy</Link>
                {['Terms', 'Contact'].map((l) => (
                    <Link key={l} href="#" className="text-[0.78rem] text-muted-foreground transition-colors hover:text-foreground">{l}</Link>
                ))}
            </nav>
        </footer>
    )
}