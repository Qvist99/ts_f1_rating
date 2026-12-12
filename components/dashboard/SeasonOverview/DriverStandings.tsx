
import { DriverStandingsPromise, DriversPromise } from "@/lib/types"
import { use } from "react"
import { StandingsList } from "@/components/dashboard/SeasonOverview/StandingsList"

interface DriverStandingsProps {
    driverStandingsPromise: DriverStandingsPromise,
    driversPromise: DriversPromise
}

export function DriverStandings({ driverStandingsPromise, driversPromise }: DriverStandingsProps) {

    const { data: driverStandings, error: driverStandingsError } = use(driverStandingsPromise)
    const { data: drivers, error: driversError } = use(driversPromise)




    if (driverStandingsError || driversError) {
        console.log(driverStandingsError || driversError)
        return <div></div>
    }

    const standingsListItems = driverStandings?.standings.map((standing) => {


        const driverInfo = drivers?.find(driver => driver.driver_number === standing.driver_number)

        return {
            position: standing.position_current,
            previous_position: standing.position_start,
            value: standing.points_current,
            mainLabel: driverInfo ? `${driverInfo.drivers.first_name} ${driverInfo.drivers.last_name}` : `Driver ${standing.driver_number}`,
            hexColor: driverInfo ? `#${driverInfo.team_color}` : "#000000",
            subLabel: driverInfo ? driverInfo?.team_name : ""
        }
    }) || []


    return (
        <StandingsList items={standingsListItems} valueSuffix="pts" showRatingBar={false} showDelta={true} emptyStateText="No driver standings available" />
    )
}
