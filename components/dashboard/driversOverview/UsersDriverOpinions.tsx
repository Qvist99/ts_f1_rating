import { Slider } from "@/components/dashboard/Slider";
import { DriverCard } from "@/components/dashboard/driversOverview/DriverCard";
import { FanCommentsCard } from "@/components/dashboard/driversOverview/FanCommentsCard";
import type { DriverWithCommentsAndStats } from "@/lib/types";

interface UsersDriverOpinionsProps {
    driversWithStatsAndRace: (DriverWithCommentsAndStats & {
        best_race: {
            race_name: string;
            round: number;
            date_end: string;
        } | null;
    })[];
}

export async function UsersDriverOpinions({ driversWithStatsAndRace }: UsersDriverOpinionsProps) {
    return (
        <Slider
            pages={driversWithStatsAndRace.map(driver => (
                <div className="h-full flex flex-col md:flex-row gap-2 bg-card">
                    <div className="bg-card-bg border-2 border-card-border h-full rounded md:w-[50%]">
                        <DriverCard driver={driver} />
                    </div>
                    <div className="bg-card-bg border-2 border-card-border h-full rounded md:w-[50%]">
                        <FanCommentsCard driver={driver} />
                    </div>
                </div>
            ))}
        />

    )
}