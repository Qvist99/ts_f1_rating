import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { connection } from "next/server";

interface NavbarProps {
    children: React.ReactNode
}

export default async function Navbar({ children }: NavbarProps) {
    await connection();
    const currentYear = new Date().getFullYear()

    return (
        <div className="flex items-center justify-between h-14 bg-card border-b gap-4 px-gutter">
            <div className="flex items-center gap-2 h-full">
                <Link href="/dashboard" className="flex items-center text-sm text-muted-foreground px-2 rounded hover:text-primary">
                    <ChevronLeft className="w-4 h-4 inline-block mr-1" />
                    Back
                </Link>
                <Seperator />
                <p className="font-condensed text-2xl">Fan Comments</p>
            </div>

            <div className="flex gap-4 items-center">
                <div className="hidden md:flex items-center px-3 py-1 text-muted-foreground bg-accent rounded font-condensed text-sm h-fit">
                    <span>
                        {currentYear} SEASON
                    </span>
                </div>
                <div>
                    {children}
                </div>
            </div>
        </div>
    )
}





function Seperator() {
    return (
        <div className="h-[80%] w-px bg-border" />
    )
}