/**
 * Customer Journey Funnel.
 * Uses the backend's distinct-customer, cumulative step counts (from /analytics)
 * so the funnel is monotonic and de-duplicated — NOT raw event-row counts.
 */
function JourneyFunnel({ analytics }) {

    if (!analytics) return null;

    const started = analytics.totalApplications ?? 0;

    const steps = [
        { title: "Personal Details", value: analytics.personalStep ?? 0 },
        { title: "Profile Details", value: analytics.profileStep ?? 0 },
        { title: "Employment Details", value: analytics.employmentStep ?? 0 },
        { title: "Loan Details", value: analytics.loanStep ?? 0 },
        { title: "Application Submitted", value: analytics.submittedApplications ?? 0 }
    ];

    const base = started || 1;

    return (

        <div className="bg-slate-900 rounded-2xl shadow-lg p-8 mt-8">

            <h2 className="text-3xl font-bold text-cyan-400 mb-8">
                Customer Journey Funnel
            </h2>

            <div className="space-y-8">

                {steps.map((step, index) => {

                    const percentage = ((step.value / base) * 100).toFixed(0);

                    // Customers lost at this stage vs. the previous stage
                    const previousValue = index === 0 ? started : steps[index - 1].value;
                    const dropOff = Math.max(0, previousValue - step.value);

                    return (

                        <div key={step.title}>

                            <div className="flex justify-between mb-2">

                                <div>

                                    <h3 className="text-white font-semibold">
                                        {step.title}
                                    </h3>

                                    <p className="text-sm text-slate-400">
                                        Drop-off : {dropOff}
                                    </p>

                                </div>

                                <div className="text-right">

                                    <p className="text-cyan-400 font-bold">
                                        {step.value}
                                    </p>

                                    <p className="text-slate-400 text-sm">
                                        {percentage}%
                                    </p>

                                </div>

                            </div>

                            <div className="w-full bg-slate-800 rounded-full h-5">

                                <div
                                    className="bg-gradient-to-r from-cyan-500 to-blue-500 h-5 rounded-full transition-all duration-700"
                                    style={{
                                        width: `${percentage}%`
                                    }}
                                ></div>

                            </div>

                        </div>

                    );

                })}

            </div>

        </div>

    );

}

export default JourneyFunnel;
