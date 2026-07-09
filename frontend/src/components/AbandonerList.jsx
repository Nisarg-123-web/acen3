// PS5: "enables the business to improve conversion rates".
// The concrete action: a follow-up list of dropped customers with captured
// contact details, exportable to Excel for the collections/sales team.

import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { getAbandoners } from "../utils/abandoners";

function AbandonerList({ applications = [], events = [], search = "" }) {

    const [pageSize, setPageSize] = useState(15);
    const [page, setPage] = useState(0);

    const abandoners = useMemo(() => {
        const all = getAbandoners(applications, events);
        const q = (search || "").trim().toLowerCase();
        if (!q) return all;
        return all.filter(a =>
            a.name?.toLowerCase().includes(q) || a.email?.toLowerCase().includes(q)
        );
    }, [applications, events, search]);

    // ---- pagination ----
    const total = abandoners.length;
    const showAll = pageSize === "ALL";
    const size = showAll ? (total || 1) : pageSize;
    const pageCount = Math.max(1, Math.ceil(total / size));
    const currentPage = Math.min(page, pageCount - 1);
    const start = currentPage * size;
    const visible = showAll ? abandoners : abandoners.slice(start, start + size);

    const changePageSize = (val) => {
        setPageSize(val === "ALL" ? "ALL" : Number(val));
        setPage(0);
    };

    // Export the FULL filtered list (not just the current page)
    const handleExport = () => {
        const rows = abandoners.map(a => ({
            Name: a.name,
            Email: a.email,
            "Step Abandoned": a.stepName,
            "Loan Amount": a.loanAmount ?? "",
            Employment: a.employment ?? ""
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Abandoners");
        XLSX.writeFile(wb, "FlowSense_ReEngagement_List.xlsx");
    };

    return (
        <div className="bg-slate-900 rounded-2xl p-8 shadow-lg">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-cyan-400">
                        Re-engagement List — Recover Lost Applicants
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        {total} customers dropped off, with captured contact details for follow-up.
                    </p>
                </div>
                <button
                    onClick={handleExport}
                    disabled={!total}
                    className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white rounded-lg font-semibold whitespace-nowrap"
                >
                    ⬇ Export Excel
                </button>
            </div>

            {/* Controls: page-size dropdown + prev/next */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span>Show</span>
                    <select
                        value={pageSize}
                        onChange={(e) => changePageSize(e.target.value)}
                        className="bg-slate-800 text-white border border-slate-700 rounded-md px-2 py-1 focus:outline-none focus:border-cyan-500"
                    >
                        <option className="bg-slate-800 text-white" value={15}>15</option>
                        <option className="bg-slate-800 text-white" value={30}>30</option>
                        <option className="bg-slate-800 text-white" value={50}>50</option>
                        <option className="bg-slate-800 text-white" value="ALL">All</option>
                    </select>
                    <span>entries</span>
                </div>

                <div className="flex items-center gap-3 text-sm">
                    <span className="text-slate-400">
                        {total === 0 ? "0" : `${start + 1}–${Math.min(start + size, total)}`} of {total}
                    </span>
                    <button
                        onClick={() => setPage(p => Math.max(0, p - 1))}
                        disabled={showAll || currentPage === 0}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-md text-white"
                        aria-label="Previous page"
                    >
                        ◀
                    </button>
                    <span className="text-slate-400">
                        {showAll ? 1 : currentPage + 1} / {showAll ? 1 : pageCount}
                    </span>
                    <button
                        onClick={() => setPage(p => Math.min(pageCount - 1, p + 1))}
                        disabled={showAll || currentPage >= pageCount - 1}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-md text-white"
                        aria-label="Next page"
                    >
                        ▶
                    </button>
                </div>
            </div>

            {total === 0 ? (
                <p className="text-slate-500">No abandoned journeys match.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="text-slate-400 border-b border-slate-700">
                            <tr>
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Step Abandoned</th>
                                <th className="px-4 py-3">Loan Amount</th>
                                <th className="px-4 py-3">Employment</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((a, i) => (
                                <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/50">
                                    <td className="px-4 py-3 text-white">{a.name}</td>
                                    <td className="px-4 py-3 text-cyan-300">{a.email}</td>
                                    <td className="px-4 py-3">
                                        <span className="px-2 py-1 rounded bg-red-500/20 text-red-300">
                                            {a.stepName}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">
                                        {a.loanAmount ? "₹ " + Number(a.loanAmount).toLocaleString() : "—"}
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">{a.employment || "—"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AbandonerList;
