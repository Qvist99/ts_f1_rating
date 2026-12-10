import { cn } from "@/lib/utils"

interface CardProps {
    children: React.ReactNode
    hasBorder?: boolean
    applyPadding?: boolean
    className?: string
}

export default function Card({ children, hasBorder = true, applyPadding = true, className = "" }: CardProps) {
    return (
        <div className={cn("rounded-md w-full h-full border-border", hasBorder ? 'border-2 bg-card' : 'border-0', applyPadding ? 'py-2 px-4' : '', className)}>
            {children}
        </div>
    )
}
