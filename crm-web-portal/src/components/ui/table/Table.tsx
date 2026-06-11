import { useState, useMemo } from "react";

export default function Table({ headers, data = [], renderRow }: any) {
    const [searchTerm, setSearchTerm] = useState("");
    const [sortConfig, setSortConfig] = useState<{
        key: string;
        direction: "asc" | "desc" | null;
    } | null>(null);

    // 1. Global Search Filtering
    const filteredData = useMemo(() => {
        if (!searchTerm) return data;
        const lowercasedSearch = searchTerm.toLowerCase();

        return data.filter((item: any) => {
            // Check if any property value matches the search term
            return Object.values(item).some((val) =>
                String(val).toLowerCase().includes(lowercasedSearch)
            );
        });
    }, [data, searchTerm]);

    // 2. Sorting Logic
    const sortedData = useMemo(() => {
        if (!sortConfig || sortConfig.direction === null) return filteredData;

        return [...filteredData].sort((a, b) => {
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];

            if (aValue === undefined || aValue === null) return 1;
            if (bValue === undefined || bValue === null) return -1;

            const aSort = typeof aValue === "string" ? aValue.toLowerCase() : aValue;
            const bSort = typeof bValue === "string" ? bValue.toLowerCase() : bValue;

            if (aSort < bSort) return sortConfig.direction === "asc" ? -1 : 1;
            if (aSort > bSort) return sortConfig.direction === "asc" ? 1 : -1;
            return 0;
        });
    }, [filteredData, sortConfig]);

    // Handle header click to cycle: ASC -> DESC -> Null (Unsorted)
    const handleSort = (headerKey: string) => {
        setSortConfig((prev) => {
            if (prev?.key === headerKey) {
                if (prev.direction === "asc") return { key: headerKey, direction: "desc" };
                if (prev.direction === "desc") return null; // reset to unsorted
            }
            return { key: headerKey, direction: "asc" }; // new sort
        });
    };

    return (
        <div className="flex flex-col w-full">
            {/* Search Bar - Integrated with table header */}
            <div className="flex items-center justify-end px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                <div className="relative w-full max-w-xs">
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-1.5 text-sm bg-gray-50 border border-gray-200 rounded-md outline-hidden focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:bg-gray-900/50 dark:border-gray-700 dark:text-gray-100 transition-shadow"
                    />
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            {/* Table grid */}
            <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 dark:bg-gray-800/80 dark:border-gray-700">
                            {headers?.map((header: any, index: any) => {
                                const isActions = header.toLowerCase() === "actions";
                                const isSorted = sortConfig?.key === header.toLowerCase();

                                return (
                                    <th
                                        key={index}
                                        onClick={() => !isActions && handleSort(header.toLowerCase())}
                                        className={`py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider dark:text-gray-300 select-none ${isActions ? "w-[1%] whitespace-nowrap text-center cursor-default" : "cursor-pointer hover:bg-gray-200/50 dark:hover:bg-gray-700/50 transition-colors"
                                            }`}
                                    >
                                        <div className={`flex items-center gap-1.5 ${isActions ? "justify-center" : ""}`}>
                                            {header}
                                            {!isActions && (
                                                <span className="text-gray-400 flex items-center">
                                                    {isSorted && sortConfig?.direction === "asc" ? (
                                                        <svg className="w-3 h-3 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" /></svg>
                                                    ) : isSorted && sortConfig?.direction === "desc" ? (
                                                        <svg className="w-3 h-3 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                                                    ) : (
                                                        <svg className="w-3.5 h-3.5 opacity-40 transition-opacity hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/50 dark:divide-gray-800">
                        {sortedData.length > 0 ? (
                            sortedData.map((item: any, index: number) => renderRow(item, index))
                        ) : (
                            <tr>
                                <td colSpan={headers.length} className="py-6 text-center text-sm text-gray-500">
                                    No records found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
