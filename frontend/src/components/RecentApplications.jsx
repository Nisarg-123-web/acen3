import { useMemo, useState } from "react";

function RecentApplications({ applications = [], events = [], search = "" }) {

    const [pageSize, setPageSize] = useState(15);
    const [page, setPage] = useState(0);

    // Merge finalized applications and real-time live drop-out drafts together
    const unifiedCustomerBoard = useMemo(() => {
        // 1. Format complete applications
        const completed = applications.map(app => ({
            id: app.id,
            name: app.name || app.fullName || "Unknown Applicant",
            step: "Step 5: Submitted",
            loanAmount: app.loanAmount,
            status: "COMPLETED",
            warning: null,
            time: app.createdAt || new Date()
        }));

        // 2. Extract active drop-outs and live drafts from journey events
        const draftEvents = events.filter(evt => evt.eventName?.includes("Draft Auto-Saved"));

        // Group by user name to keep the dashboard clear of duplicates
        const uniqueDrafts = {};
        draftEvents.forEach(evt => {
            if (!uniqueDrafts[evt.customerName]) {
                uniqueDrafts[evt.customerName] = {
                    id: evt.id,
                    name: evt.customerName,
                    step: `Step ${evt.stepNumber || 1}`,
                    loanAmount: evt.metaData?.loanAmount || "",
                    status: "ABANDONED",
                    warning: evt.clusterRiskWarning || null,
                    time: evt.eventTime
                };
            }
        });

        const drafts = Object.values(uniqueDrafts);

        // Combine them together, sorting by the most recent active users first
        return [...drafts, ...completed].sort((a, b) => new Date(b.time) - new Date(a.time));
    }, [applications, events]);

    // Apply the dashboard search box to the whole board (completed + abandoned)
    const board = useMemo(() => {
        const q = (search || "").trim().toLowerCase();
        if (!q) return unifiedCustomerBoard;
        return unifiedCustomerBoard.filter(r => r.name?.toLowerCase().includes(q));
    }, [unifiedCustomerBoard, search]);

    // ---- pagination ----
    const total = board.length;
    const showAll = pageSize === "ALL";
    const size = showAll ? (total || 1) : pageSize;
    const pageCount = Math.max(1, Math.ceil(total / size));
    const currentPage = Math.min(page, pageCount - 1);
    const start = currentPage * size;
    const visible = showAll
        ? board
        : board.slice(start, start + size);

    const changePageSize = (val) => {
        setPageSize(val === "ALL" ? "ALL" : Number(val));
        setPage(0);
    };

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-xl font-bold text-cyan-400">Live Customer Funnel &amp; Cluster Monitor</h3>
                    <p className="text-xs text-slate-400 mt-1">Real-time behavior analytics tracking abandonment trends field-by-field.</p>
                </div>
                <div className="flex gap-2">
                    <span className="flex items-center gap-1.5 text-xs bg-emerald-950/50 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-md">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Safe
                    </span>
                    <span className="flex items-center gap-1.5 text-xs bg-red-950/50 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-md">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span> Cluster Alert Triggered
                    </span>
                </div>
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

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-slate-800 text-xs font-semibold uppercase text-cyan-500 bg-slate-950/40">
                            <th className="px-4 py-3">Applicant Name</th>
                            <th className="px-4 py-3">Friction Drop-off Point</th>
                            <th className="px-4 py-3">Loan Amount Requested</th>
                            <th className="px-4 py-3">Funnel Status</th>
                            <th className="px-4 py-3">Risk Assessment Engine Flags</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                        {visible.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="text-center py-8 text-slate-500">
                                    No live customer telemetry events discovered.
                                </td>
                            </tr>
                        ) : (
                            visible.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-800/30 transition-colors">
                                    <td className="px-4 py-4 font-medium text-white">{row.name}</td>
                                    <td className="px-4 py-4 text-slate-300 font-mono text-xs">{row.step}</td>
                                    <td className="px-4 py-4 text-slate-300 font-semibold">
                                        {row.loanAmount ? `₹${Number(row.loanAmount).toLocaleString("en-IN")}` : "—"}
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                                            row.status === "COMPLETED"
                                                ? "bg-green-950 text-green-400 border border-green-500/20"
                                                : "bg-amber-950 text-yellow-500 border border-yellow-500/20"
                                        }`}>
                                            {row.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4">
                                        {row.warning ? (
                                            <div className="bg-red-950/60 border border-red-500/40 text-red-400 p-2.5 rounded-lg text-xs font-medium flex items-start gap-2 max-w-md shadow-lg animate-pulse">
                                                <span>{row.warning}</span>
                                            </div>
                                        ) : (
                                            <span className="text-emerald-400 text-xs flex items-center gap-1 font-medium bg-emerald-950/20 border border-emerald-500/10 px-2 py-1 rounded-md w-max">
                                                ✓ Clean User Profile Flow
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default RecentApplications;
