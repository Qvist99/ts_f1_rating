import Card from '@/components/ui/dashboard/Card'
import UserDriverOpinionsServer from './_components/UserDriverOpinionsServer'
import SeasonOverviewPanel from '@/components/ui/dashboard/SeasonOverview/SeasonOverviewPanel'
import { DashboardNavbar } from '@/components/ui/dashboard/DashboardNavbar'
import { Suspense } from "react"
import AuthWidgetSkeleton from "@/components/authWidget/AuthWidgetSkeleton"
import { SeasonOverviewPanelSkeleton } from '@/components/ui/dashboard/SeasonOverview/SeasonOverviewPanelSkeleton'
import UsersDriverOpinionsSkeleton from '@/components/ui/dashboard/driversOverview/UsersDriverOpinionsSkeleton'
import AuthWidgetServer from "@/components/authWidget/server/AuthWidgetServer"
import NextRaceWeekendServer from './_components/NextRaceWeekendServer'
import NextRaceWeekendSkeleton from '@/components/ui/dashboard/nextRaceWeekend/NextRaceWeekendSkeleton'
import { DashboardViews } from '@/components/ui/dashboard/DashboarViews'

const showOnly = {
  race: 'max-md:group-data-[active=standings]/dash:hidden max-md:group-data-[active=spotlight]/dash:hidden',
  spotlight: 'max-md:group-data-[active=race]/dash:hidden max-md:group-data-[active=standings]/dash:hidden',
  standings: 'max-md:group-data-[active=race]/dash:hidden max-md:group-data-[active=spotlight]/dash:hidden',
}


export default async function Dashboard() {
  return (
    <div className="px-gutter-dashboard">
      <DashboardNavbar >
        <Suspense fallback={<AuthWidgetSkeleton />}>
          <AuthWidgetServer />
        </Suspense>
      </DashboardNavbar>

      <DashboardViews>
        <main
          className="
            grid grid-cols-1 gap-4
            lg:h-[calc(100vh-126px)]
            lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]
            lg:grid-rows-1
            pb-8
            lg:pb-0
          "
        >
          <div className="grid min-h-0 content-start gap-4 max-md:contents lg:h-full lg:grid-rows-[2fr_3fr]">
            <Card className={showOnly.race}>
              <Suspense fallback={<NextRaceWeekendSkeleton />}>
                <NextRaceWeekendServer />
              </Suspense>
            </Card>

            <Card
              className={`lg:h-full ${showOnly.spotlight}`}
              hasBorder={false}
              applyPadding={false}
            >
              <Suspense fallback={<UsersDriverOpinionsSkeleton />}>
                <UserDriverOpinionsServer />
              </Suspense>
            </Card>
          </div>

          <Card
            applyPadding={false}
            className={`min-h-0 overflow-y-auto lg:h-full ${showOnly.standings}`}
          >
            <Suspense fallback={<SeasonOverviewPanelSkeleton />}>
              <SeasonOverviewPanel />
            </Suspense>
          </Card>
        </main>
      </DashboardViews>
    </div>
  )
}