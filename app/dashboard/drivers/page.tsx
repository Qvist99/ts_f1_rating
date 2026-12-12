import Navbar from "@/components/drivers/Navbar"
import DriversListServer from "./_components/DriversListServer"
import DriversListSkeleton from "@/components/drivers/DriversListSkeleton"
import AuthWidgetSkeleton from "@/components/authWidget/AuthWidgetSkeleton"
import AuthWidgetServer from "@/components/authWidget/server/AuthWidgetServer"
import NavbarSkeleton from "@/components/drivers/NavbarSkeleton"
import { Suspense } from "react"

export default async function page() {

    return (
        <div>
            <Suspense fallback={<NavbarSkeleton />}>
                <Navbar>
                    <Suspense fallback={<AuthWidgetSkeleton />}>
                        <AuthWidgetServer />
                    </Suspense>
                </Navbar>
            </Suspense>

            <Suspense fallback={<DriversListSkeleton />}>
                <DriversListServer />
            </Suspense>
        </div>
    )
}
