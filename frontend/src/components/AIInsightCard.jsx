import React from "react";

function AIInsightCard({ insight }) {
    // Safely parse structured JSON object keys or fallback to standard prose text
    let parsedData = null;
    try {
        parsedData = typeof insight === "string" ? JSON.parse(insight) : insight;
    } catch (e) {
        parsedData = null;
    }

    return (
        <div className="bg-slate-900 rounded-xl p-8 shadow-lg">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-cyan-400">
                    Analytics Engine
                </h2>
                <span className="px-4 py-2 bg-cyan-500/20 text-cyan-300 rounded-full text-sm">
                    Insights Engine
                </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-800 rounded-xl p-5">
                    <p className="text-slate-400 text-sm">Engine</p>
                    <h3 className="text-green-400 text-xl font-bold mt-2">
                        Insights Engine
                    </h3>
                </div>

                <div className="bg-slate-800 rounded-xl p-5">
                    <p className="text-slate-400 text-sm">Analysis Status</p>
                    <h3 className="text-green-400 text-xl font-bold mt-2">
                        Completed
                    </h3>
                </div>

                <div className="bg-slate-800 rounded-xl p-5">
                    <p className="text-slate-400 text-sm">Data Source</p>
                    <h3 className="text-cyan-400 text-xl font-bold mt-2">
                        Live Dashboard
                    </h3>
                </div>

                <div className="bg-slate-800 rounded-xl p-5">
                    <p className="text-slate-400 text-sm">Analysis Type</p>
                    <h3 className="text-yellow-400 text-xl font-bold mt-2">
                        Business Intelligence
                    </h3>
                </div>
            </div>

            <div className="mt-8 bg-slate-800 rounded-xl p-6 border-l-4 border-cyan-500">
                <h3 className="text-cyan-300 font-semibold mb-4">
                    Analysis Preview
                </h3>
                <div className="max-h-64 overflow-y-auto text-slate-200 text-sm leading-7 font-sans">
                    {parsedData ? (
                        <div className="space-y-4">
                            <div>
                                <span className="text-xs font-bold text-cyan-400 block mb-1 uppercase tracking-wider">Funnel Overview</span>
                                <p className="text-slate-200">{parsedData.reasoning}</p>
                            </div>
                            {parsedData.suggestions && (
                                <div>
                                    <span className="text-xs font-bold text-green-400 block mb-2 uppercase tracking-wider">Strategy Checklist</span>
                                    <ul className="list-decimal pl-5 space-y-1 text-slate-300">
                                        {parsedData.suggestions.map((item, i) => (
                                            <li key={i}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : (
                        <p className="whitespace-pre-wrap">{insight || "Generating analysis..."}</p>
                    )}
                </div>
            </div>

            <div className="mt-6 bg-slate-800 rounded-xl p-4">
                <p className="text-slate-400 text-sm leading-7">
                    This analysis is generated dynamically using
                    applicant behaviour, customer journey analytics,
                    loan portfolio statistics, ML prediction outcomes,
                    and conversion metrics.
                </p>
            </div>
        </div>
    );
}

export default AIInsightCard;