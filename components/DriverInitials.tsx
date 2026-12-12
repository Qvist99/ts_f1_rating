import { cn } from "@/lib/utils";

interface DriverHeadshotImageProps {
    driverInitials: string;
    teamColor: string;
    className?: string;
}


export function DriverInitials({ driverInitials, teamColor, className = "" }: DriverHeadshotImageProps) {
    return (
        <div className={"flex items-center justify-center rounded-full overflow-hidden border-2 bg-accent font-condensed text-white"} style={{ borderColor: `#${teamColor}` }}>
            <div className={cn("flex items-center justify-center font-bold text-xl", className)}>
                {driverInitials}
            </div>
        </div>
    );
}