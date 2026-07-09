import { useState } from "react";
import Swal from "sweetalert2";

import {
    LayoutDashboard,
    FileText,
    BarChart3,
    BrainCircuit,
    Settings
} from "lucide-react";

function Sidebar() {

    const menus = [

        {
            title: "Dashboard",
            icon: <LayoutDashboard size={20} />,
            sectionId: "section-dashboard"
        },

        {
            title: "Applications",
            icon: <FileText size={20} />,
            sectionId: "section-applications"
        },

        {
            title: "Analytics",
            icon: <BarChart3 size={20} />,
            sectionId: "section-analytics"
        },

        {
            title: "Insights",
            icon: <BrainCircuit size={20} />,
            sectionId: "section-ai-insights"
        },

        {
            title: "Settings",
            icon: <Settings size={20} />,
            sectionId: null
        }

    ];

    const [activeMenu, setActiveMenu] = useState("Dashboard");

    /*
     * =====================================================
     * HANDLE MENU CLICK
     * =====================================================
     * FlowSense AI is a single-page dashboard (only one
     * protected /dashboard route), so "navigation" here
     * means: highlight the clicked item and smooth-scroll
     * to the matching section already rendered on the page.
     */
    const handleMenuClick = (menu) => {
        setActiveMenu(menu.title);

        if (!menu.sectionId) {
            Swal.fire({
                icon: "info",
                title: "Coming Soon",
                text: `${menu.title} isn't available yet.`,
                background: "#0f172a",
                color: "#ffffff",
                confirmButtonColor: "#06b6d4"
            });
            return;
        }

        const target = document.getElementById(menu.sectionId);
        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (

        <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">

            <div className="p-8">

                <h1 className="text-3xl font-bold text-cyan-400">

                    FlowSense AI

                </h1>

                <p className="text-slate-400 mt-2">

                    Loan Intelligence

                </p>

            </div>

            <nav className="flex-1 px-4">

                {

                    menus.map(menu => {

                        const isActive = activeMenu === menu.title;

                        return (

                            <button

                                key={menu.title}

                                onClick={() => handleMenuClick(menu)}

                                className={`w-full flex items-center gap-3 px-5 py-4 rounded-xl mb-3 transition
                                ${
                                    isActive
                                        ? "bg-cyan-950/40 border border-cyan-500/50 text-cyan-400"
                                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                }`}

                            >

                                {menu.icon}

                                {menu.title}

                            </button>

                        );

                    })

                }

            </nav>

        </aside>

    );

}

export default Sidebar;
