"use client"
import { useState } from "react"

interface Tab {
    id: string;
    label: string;
    content: React.ReactNode;
}

interface TabsProps {
    tabs: Tab[];
    defaultTab?: string;
}


export default function Tabs({ tabs, defaultTab }: TabsProps) {
    const [activeTab, setActiveTab] = useState(defaultTab ?? tabs[0].id)

    return (
        <div className="h-full ">
            <div className="max-md:p-4 flex justify-between w-full overflow-x-auto border-b border-border px-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`shrink-0 cursor-pointer whitespace-nowrap text-sm
                max-md:min-h-10 max-md:rounded-full max-md:border max-md:px-4
                ${activeTab === tab.id
                                ? 'max-md:border-primary max-md:bg-primary max-md:text-primary-foreground md:border-b-2 md:border-primary'
                                : 'max-md:border-border max-md:bg-bg text-muted-foreground md:border-b-2 md:border-transparent md:hover:border-muted-foreground'}
                md:px-2.5 md:py-4 lg:text-xs xl:text-sm`}


                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className={`h-fit lg:h-full overflow-scroll px-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none lg:pb-16`}>
                {tabs.find((tab) => tab.id === activeTab)?.content}
            </div>


        </div>
    )
}



