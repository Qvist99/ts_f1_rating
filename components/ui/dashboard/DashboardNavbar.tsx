import Link from 'next/link'
import { SteeringWheel } from "lucide-react"

interface DashboardNavbarProps {
    children: React.ReactNode;
}


export async function DashboardNavbar({ children }: DashboardNavbarProps) {

    return (
        <div className="flex flex-row items-center h-19 justify-between">
            <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse shrink-0" />
                <p className="font-condensed font-bold text-2xl text-primary tracking-[0.04em] uppercase">
                    F1 Ratings
                </p>
            </div>

            <div className="flex items-center gap-2">
                <Link
                    href="/dashboard/user-comments"
                    className="flex items-center gap-2 text-sm font-medium border px-3 py-2 rounded-md bg-accent hover:border-primary transition-colors duration-150"
                >
                    Drivers
                    <SteeringWheel className="w-4 h-4" />
                </Link>
                {children}
            </div>
        </div>

    )
}