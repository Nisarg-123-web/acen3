import React from "react";

function BusinessRecommendation({ summary, insight }) {
    if (!summary) return null;

    const approvalRate = summary.approvalRate ?? 0;
    const bestEmployment = summary.bestEmployment ?? "N/A";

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
                    Business Recommendations
                </h2>
                <span className="px-4 py-2 bg-green-500/20 text-green-300 rounded-full text-sm">
                    Insights Engine
                </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-800 rounded-xl p-5">
                    <p className="text-slate-400 text-sm">Approval Rate</p>
                    <h3 className="text-3xl font-bold text-green-400 mt-2">
                        {approvalRate.toFixed(1)}%
                    </h3>
                </div>

                <div className="bg-slate-800 rounded-xl p-5">
                    <p className="text-slate-400 text-sm">Best Customer Segment</p>
                    <h3 className="text-2xl font-bold text-cyan-400 mt-2">
                        {bestEmployment}
                    </h3>
                </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-6 border-l-4 border-green-500">
                <h3 className="text-green-300 font-semibold mb-4">
                    Recommendations
                </h3>
                <div className="text-white leading-7 text-sm font-sans">
                    {parsedData?.suggestions ? (
                        <ul className="list-disc pl-5 space-y-2">
                            {parsedData.suggestions.map((suggestion, index) => (
                                <li key={index} className="text-slate-200">
                                    {suggestion}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="whitespace-pre-wrap">{insight || "Generating business recommendations..."}</p>
                    )}
                </div>
            </div>

            <div className="mt-6 p-4 bg-slate-800 rounded-xl">
                <p className="text-slate-400 text-sm leading-7">
                    Recommendations are generated dynamically using current
                    customer journey analytics, ML prediction outcomes,
                    application trends and portfolio performance.
                </p>
            </div>
        </div>
    );
}

export default BusinessRecommendation;