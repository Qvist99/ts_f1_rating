import { Suspense } from "react"
import RateRacePageServer from "./_components/RateRacePageServer"
import RateRacePageSkeleton from "./_components/RateRacePageSkeleton"
export default async function page({ params }: { params: Promise<{ raceId: string }> }) {

    return (
        <Suspense fallback={<RateRacePageSkeleton />}>
            <RateRacePageServer params={params} />
        </Suspense>
    )
}
