function DashboardFilters({ filters, setFilters }) {

    const handleChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    const selectClass =
        "bg-slate-800 text-white rounded-lg p-3 border border-slate-700 focus:outline-none focus:border-cyan-500";
    const optionClass = "bg-slate-800 text-white";

    return (

        <div className="bg-slate-900 rounded-xl p-6 shadow-lg mb-8">

            <div className="grid grid-cols-4 gap-5">

                <select
                    name="employment"
                    value={filters.employment}
                    onChange={handleChange}
                    className={selectClass}
                >
                    <option className={optionClass} value="All">All Employment</option>
                    <option className={optionClass} value="Salaried">Salaried</option>
                    <option className={optionClass} value="Self Employed">Self Employed</option>
                </select>

                <select
                    name="status"
                    value={filters.status}
                    onChange={handleChange}
                    className={selectClass}
                >
                    <option className={optionClass} value="All">All Decisions</option>
                    <option className={optionClass} value="Approved">Approved</option>
                    <option className={optionClass} value="Rejected">Rejected</option>
                </select>

                <input
                    type="text"
                    name="search"
                    value={filters.search}
                    onChange={handleChange}
                    placeholder="Search name or email"
                    className="bg-slate-800 text-white placeholder-slate-400 rounded-lg p-3 border border-slate-700 focus:outline-none focus:border-cyan-500"
                />

                <button
                    onClick={() =>
                        setFilters({
                            employment: "All",
                            status: "All",
                            search: ""
                        })
                    }
                    className="bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-semibold"
                >
                    Reset Filters
                </button>

            </div>

        </div>

    );

}

export default DashboardFilters;
