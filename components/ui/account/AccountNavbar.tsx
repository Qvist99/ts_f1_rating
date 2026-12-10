import Link from "next/link"
import { ChevronLeft } from "lucide-react";


export default function AccountNavbar() {
    return (
        <div className="flex items-center justify-between h-14 bg-accent -mx-36 px-36 border-b gap-4">
            <div className="flex items-center gap-2 h-full">
                <Link href="/dashboard" className="mt-1 flex items-center text-text-muted px-2 rounded hover:text-primary">
                    <ChevronLeft className="w-4 h-4 inline-block mr-1" />
                    Back
                </Link>
                <Separator />
                <p className="font-condensed text-2xl">Account</p>
            </div>
        </div>
    )
}





//This should really just be its own component (To lazy to fix for now 27/05/2026) (Slap on wrist if still here in a few weeks time)
// Still here 07/12/2026 xdd
function Separator() {
    return (
        <div className="h-[80%] w-px bg-border" />
    )
}