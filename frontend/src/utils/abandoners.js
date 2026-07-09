// Derives the list of customers who dropped off (started a journey but never
// submitted a COMPLETED application), keyed by email. Computed from data the
// dashboard already loads — no backend/Gemini calls.

const STEP_NAMES = {
    1: "Personal Details",
    2: "Profile Details",
    3: "Employment Details",
    4: "Loan Details"
};

export function getAbandoners(applications = [], events = []) {
    const submitted = new Set(
        applications
            .filter(a => (a.status || "").toUpperCase() === "COMPLETED" && a.email)
            .map(a => a.email.toLowerCase())
    );

    const byCustomer = {};
    events.forEach(e => {
        const email = e.email ? e.email.toLowerCase() : null;
        const key = email || (e.customerName ? "name:" + e.customerName.toLowerCase() : null);
        if (!key) return;

        if (!byCustomer[key]) {
            byCustomer[key] = {
                name: e.customerName || "Anonymous",
                email: email || "—",
                step: 0,
                loanAmount: null,
                employment: null
            };
        }

        const c = byCustomer[key];
        const step = e.stepNumber || 1;
        if (step >= c.step) c.step = step;
        if (e.metaData?.loanAmount) c.loanAmount = e.metaData.loanAmount;
        if (e.metaData?.employmentType) c.employment = e.metaData.employmentType;
    });

    return Object.values(byCustomer)
        .filter(c => !(c.email !== "—" && submitted.has(c.email)))
        .map(c => ({ ...c, stepName: STEP_NAMES[c.step] || `Step ${c.step}` }))
        .sort((a, b) => a.step - b.step);
}
