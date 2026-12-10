

type SortOption = "avg_rating" | "most_discussed";

interface FilterBarProps {
    search: string;
    onSearch: (value: string) => void;
    sort: SortOption;
    onSort: (value: SortOption) => void;

}

export default function FilterBar({ search, onSearch, sort, onSort }: FilterBarProps) {
    return (
        <div className="md:sticky md:top-0 md:z-30 flex flex-col md:flex-row md:items-center gap-2 md:gap-12 mb-4 bg-card border-b py-4 px-gutter">

            <div>
                <input
                    type="text"
                    placeholder="Search drivers..."
                    value={search}
                    onChange={e => onSearch(e.target.value)}
                    className="bg-background border rounded px-3 py-2 text-sm flex-1 outline-none w-full"
                />
            </div>

            <div className="flex items-center gap-2 h-full">

                <Seperator />
                <p className="text-muted-foreground text-sm">Sort</p>
                <div className="flex gap-2">
                    <SortButton sort={sort} onSort={onSort} value="avg_rating">
                        Avg Rating
                    </SortButton>
                    <SortButton sort={sort} onSort={onSort} value="most_discussed">
                        Most Discussed
                    </SortButton>
                </div>
            </div>
        </div>
    )
}



function Seperator() {
    return (
        <div className="h-[80%] w-px bg-border" />
    )
}

function SortButton({ sort, onSort, value, children }: { sort: SortOption; onSort: (value: SortOption) => void; value: SortOption; children: React.ReactNode }) {
    return (
        <button
            onClick={() => onSort(value)}
            className={`py-1 px-3 text-sm border-2 border-card-border rounded cursor-pointer  ${sort === value ? " text-background bg-primary" : "text-muted-foreground hover:text-foreground"}`}
        >
            {children}
        </button>
    )
}