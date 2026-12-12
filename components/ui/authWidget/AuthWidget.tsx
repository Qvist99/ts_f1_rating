"use client"
import { signOut } from "@/app/auth/actions"
import Link from "next/link"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { signInWithGoogle } from "@/app/auth/actions"
import { User, LogOut } from "lucide-react"
import { UserProfile } from "@/lib/types"

interface AuthWidgetProps {
    user: UserProfile | null
    redirectTo?: string
}


export default function AuthWidget({ user, redirectTo = "/dashboard" }: AuthWidgetProps) {

    const getFirstTwoLetters =
        user?.display_name?.trim()
            ? user.display_name.trim().slice(0, 2).toUpperCase()
            : "GU"

    if (!user) {
        return (
            <form action={() => signInWithGoogle(redirectTo)}>
                <button
                    type="submit"
                    aria-label="Sign in with Google"
                    className="flex items-center justify-center gap-3 w-10 h-10 sm:w-full sm:h-auto sm:px-4 sm:py-2.5 border border-white/10 hover:border-white/20 hover:bg-white/5 transition-colors rounded-md text-sm font-medium cursor-pointer shrink-0"
                >
                    {/* Google SVG logo — official colors, no external dependency */}
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 shrink-0">
                        <path fill="#EA4335" d="M24 9.5c3.14 0 5.95 1.08 8.17 2.86l6.1-6.1C34.46 3.1 29.5 1 24 1 14.82 1 7.07 6.48 3.64 14.24l7.08 5.5C12.4 13.72 17.73 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.5 24.5c0-1.64-.15-3.22-.43-4.75H24v9h12.7c-.55 2.96-2.2 5.47-4.68 7.15l7.18 5.57C43.27 37.7 46.5 31.5 46.5 24.5z" />
                        <path fill="#FBBC05" d="M10.72 28.26A14.7 14.7 0 0 1 9.5 24c0-1.48.26-2.91.72-4.26l-7.08-5.5A23.94 23.94 0 0 0 .5 24c0 3.87.93 7.53 2.58 10.76l7.64-6.5z" />
                        <path fill="#34A853" d="M24 46.5c5.5 0 10.12-1.82 13.5-4.95l-7.18-5.57C28.6 37.5 26.4 38.5 24 38.5c-6.27 0-11.6-4.22-13.28-9.74l-7.64 6.5C6.5 43.16 14.6 46.5 24 46.5z" />
                    </svg>
                    <span className="hidden sm:inline">Sign in with Google</span>
                </button>
            </form>
        )
    }


    return (
        <div className="relative">
            <DropdownMenu>
                <DropdownMenuTrigger>
                    <span className="w-9 h-9 rounded-full bg-accent border hover:border-muted-foreground flex items-center justify-center text-xs font-medium transition-colors cursor-pointer">
                        {getFirstTwoLetters}
                    </span>
                    {user.deletion_requested_at && (
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />
                    )}
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-fit" align="end">
                    <DropdownMenuGroup>

                        <DropdownMenuLabel>
                            <p className="text-sm font-bold text-white">{user.display_name}</p>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />

                        {user.deletion_requested_at && (
                            <>
                                <div className="flex items-center gap-2 px-2 py-1.5">
                                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
                                    <p className="text-[11px] text-red-400/90 leading-relaxed">
                                        Account scheduled for deletion.{" "}
                                        <Link href="/dashboard/account" className="underline underline-offset-2">
                                            Undo
                                        </Link>
                                    </p>
                                </div>
                                <DropdownMenuSeparator />
                            </>
                        )}
                    </DropdownMenuGroup>


                    <DropdownMenuGroup>
                        <DropdownMenuItem className="cursor-pointer">
                            <Link href="/dashboard/account" className="flex gap-2 items-center w-full">
                                <User className="w-4 h-4" />
                                Account
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuItem onClick={() => signOut(redirectTo)} className="flex gap-2 items-center cursor-pointer" variant="destructive">
                            <LogOut className="w-4 h-4" />
                            Sign out
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}