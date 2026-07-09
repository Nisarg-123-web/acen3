import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts";

function PredictionPieChart({ applications }) {

    /*
     * ==========================================================
     * DECISION COUNTS
     * ==========================================================
     */

    const approved = applications.filter(

        application =>

            application.prediction === "Approved"

    ).length;

    const rejected = applications.filter(

        application =>

            application.prediction === "Rejected"

    ).length;

    /*
     * ==========================================================
     * CHART DATA
     * ==========================================================
     */

    const data = [

        {
            name: "Approved",
            value: approved
        },

        {
            name: "Rejected",
            value: rejected
        }

    ];

    const COLORS = [

        "#22c55e",

        "#ef4444"

    ];

    /*
     * ==========================================================
     * CUSTOM TOOLTIP
     * ==========================================================
     */

    const CustomTooltip = ({ active, payload }) => {

        if (active && payload && payload.length) {

            return (

                <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-white">

                    <p className="font-semibold">

                        {payload[0].name}

                    </p>

                    <p>

                        Applications : {payload[0].value}

                    </p>

                </div>

            );

        }

        return null;

    };

    return (

        <div className="bg-slate-900 rounded-2xl shadow-lg p-8">

            <h2 className="text-2xl text-cyan-400 font-bold mb-6">

                Loan Decision Distribution

            </h2>

            <ResponsiveContainer
                width="100%"
                height={320}
            >

                <PieChart>

                    <Pie

                        data={data}

                        dataKey="value"

                        nameKey="name"

                        outerRadius={110}

                        innerRadius={55}

                        paddingAngle={4}

                        label

                    >

                        {

                            data.map((entry, index) => (

                                <Cell

                                    key={index}

                                    fill={COLORS[index]}

                                />

                            ))

                        }

                    </Pie>

                    <Tooltip content={<CustomTooltip />} />

                    <Legend />

                </PieChart>

            </ResponsiveContainer>

            <div className="grid grid-cols-2 gap-4 mt-6">

                <div className="bg-green-600 rounded-xl p-4 text-center">

                    <h3 className="text-lg font-semibold text-white">

                        Approved

                    </h3>

                    <p className="text-3xl font-bold text-white mt-2">

                        {approved}

                    </p>

                </div>

                <div className="bg-red-600 rounded-xl p-4 text-center">

                    <h3 className="text-lg font-semibold text-white">

                        Rejected

                    </h3>

                    <p className="text-3xl font-bold text-white mt-2">

                        {rejected}

                    </p>

                </div>

            </div>

        </div>

    );

}

export default PredictionPieChart;