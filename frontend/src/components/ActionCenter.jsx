// PS5: "actionable insights rather than additional dashboards".
// Leads the dashboard with what to DO, derived from live metrics (works even
// if the Gemini insight is unavailable) and enriched with AI when present.

function parseInsight(insight) {
    try {
        return typeof insight === "string" ? JSON.parse(insight) : insight;
    } catch {
        return null;
    }
}

function ActionCenter({ summary, insight, abandonerCount = 0 }) {
    if (!summary) return null;

    const ai = parseInsight(insight);
    const dropRate = Math.round(summary.dropRate ?? 0);
    const step = summary.highestDropStep || "the onboarding flow";
    const approval = Math.round(summary.approvalRate ?? 0);

    const actions = [
        {
            tag: "Biggest leak",
            text: `${dropRate}% of applicants abandon before submitting — most at “${step}”. Shorten this step and drop non-essential fields to lift conversion.`
        }
    ];

    if (abandonerCount > 0) {
        actions.push({
            tag: "Recover now",
            text: `${abandonerCount} applicants left mid-way but their contact details were captured — re-engage them via call/SMS using the Re-engagement List below.`
        });
    }

    if (ai?.suggestions?.length) {
        actions.push({ tag: "Insight", text: ai.suggestions[0] });
    } else {
        actions.push({
            tag: "Approvals",
            text: `Approval rate is ${approval}% — review eligibility criteria so viable applicants aren’t discouraged.`
        });
    }

    return (
        <div className="bg-gradient-to-br from-cyan-900/40 to-slate-900 border border-cyan-700/40 rounded-2xl p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">🎯</span>
                <h2 className="text-3xl font-bold text-white">Action Center</h2>
                <span className="ml-auto px-3 py-1 bg-cyan-500/20 text-cyan-300 rounded-full text-xs">
                    What to do next
                </span>
            </div>

            <p className="text-cyan-200 text-lg mb-6">
                {summary.recommendation || "Analysing customer journey…"}
            </p>

            <div className="space-y-4">
                {actions.map((a, i) => (
                    <div key={i} className="flex gap-4 bg-slate-800/70 rounded-xl p-5 border-l-4 border-cyan-500">
                        <div className="text-2xl font-bold text-cyan-400">{i + 1}</div>
                        <div>
                            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                                {a.tag}
                            </span>
                            <p className="text-slate-100 mt-1">{a.text}</p>
                        </div>
                    </div>
                ))}
            </div>

            {ai?.reasoning && (
                <div className="mt-6 bg-slate-800/50 rounded-xl p-5">
                    <span className="text-xs font-bold text-green-400 uppercase tracking-wider">
                        Why it&apos;s happening
                    </span>
                    <p className="text-slate-300 mt-2 text-sm leading-7">{ai.reasoning}</p>
                </div>
            )}
        </div>
    );
}

export default ActionCenter;
