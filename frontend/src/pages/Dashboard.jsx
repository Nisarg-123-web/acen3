import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import DashboardLayout from "../components/DashboardLayout";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import DashboardFilters from "../components/DashboardFilters";
import DashboardCards from "../components/DashboardCards";

import ActionCenter from "../components/ActionCenter";
import AbandonerList from "../components/AbandonerList";
import { getAbandoners } from "../utils/abandoners";
import JourneyFunnel from "../components/JourneyFunnel";
import ApplicationTrendChart from "../components/ApplicationTrendChart";
import PredictionPieChart from "../components/PredictionPieChart";
import EmploymentBarChart from "../components/EmploymentBarChart";
import RiskAnalysisCard from "../components/RiskAnalysisCard";
import DropOffAnalysis from "../components/DropOffAnalysis";
import CustomerSegmentCard from "../components/CustomerSegmentCard";
import IncomeStatistics from "../components/IncomeStatistics";
import LoanStatistics from "../components/LoanStatistics";
import ApprovalGauge from "../components/ApprovalGauge";
import ExecutiveSummary from "../components/ExecutiveSummary";
import BusinessRecommendation from "../components/BusinessRecommendation";
import AIInsightCard from "../components/AIInsightCard";
import RecentApplications from "../components/RecentApplications";

import {
    getAnalytics,
    getDashboardSummary,
    getApplications,
    getJourneyEvents,
    getAIInsights
} from "../services/dashboardService";

function Dashboard() {
    const navigate = useNavigate();

    /*
     * =====================================================
     * DASHBOARD DATA STATES
     * =====================================================
     */
    const [analytics, setAnalytics] = useState(null);
    const [summary, setSummary] = useState(null);
    const [applications, setApplications] = useState([]);
    const [events, setEvents] = useState([]);
    const [aiInsight, setAIInsight] = useState("");

    /*
     * =====================================================
     * REACTION FILTERS
     * =====================================================
     */
    const [filters, setFilters] = useState({
        employment: "All",
        status: "All",
        search: ""
    });

    // /analytics returns funnel counts; /dashboard/summary returns business + drop-off
    // metrics. Field names don't overlap, so merge into one object for the cards.
    const dashboardSummary = { ...(analytics || {}), ...(summary || {}) };
    
    /*
     * =====================================================
     * DATA CORE AGGREGATOR HOOK
     * =====================================================
     */
    const loadDashboard = async () => {
        try {
            const [
                analyticsData,
                summaryData,
                appsData,
                eventsData
            ] = await Promise.all([
                getAnalytics(),
                getDashboardSummary(),
                getApplications(),
                getJourneyEvents()
            ]);

            setAnalytics(analyticsData);
            setSummary(summaryData);
            setApplications(appsData);
            setEvents(eventsData);

            /*
             * ==========================================
             * BUILD REQUEST FOR GEMINI INSIGHTS
             * ==========================================
             */
            const aiRequest = {
                approvalRate: summaryData?.approvalRate ?? 0,
                dropRate: summaryData?.dropRate ?? 0,
                highestDropStep: summaryData?.highestDropStep ?? "N/A",
                averageIncome: summaryData?.averageIncome ?? 0,
                averageLoan: summaryData?.averageLoan ?? 0,
                bestEmployment: summaryData?.bestEmployment ?? "N/A",
                averageProbability: summaryData?.averageProbability ?? 0
            };

            try {
                const aiResponse = await getAIInsights(aiRequest);

                // Gemini sometimes writes "$" for money — normalise to ₹ (INR) for display.
                const toRupees = (v) => (typeof v === "string" ? v.replace(/\$/g, "₹") : v);

                if (aiResponse && aiResponse.insight) {
                    setAIInsight(toRupees(aiResponse.insight));
                } else {
                    setAIInsight(toRupees(aiResponse) || "No explicit insights generated.");
                }
            }
            catch (error) {
                console.error("AI Insight Error Pipeline", error);
                setAIInsight("Unable to generate insights.");
            }
        }
        catch (error) {
            console.error("Dashboard Initial Data Generation Error", error);
        }
    };

    const filteredApplications = useMemo(() => {
        const q = (filters.search || "").trim().toLowerCase();
        return applications.filter(app => {
            const matchesEmployment = filters.employment === "All" || app.employmentType === filters.employment;
            const matchesStatus = filters.status === "All" || app.prediction === filters.status;
            const matchesSearch = !q ||
                app.fullName?.toLowerCase().includes(q) ||
                app.email?.toLowerCase().includes(q);
            return matchesEmployment && matchesStatus && matchesSearch;
        });
    }, [applications, filters]);

    const abandoners = useMemo(
        () => getAbandoners(applications, events),
        [applications, events]
    );

    /*
     * =====================================================
     * SECURITY & ROUTE GUARD INITIALIZATION
     * =====================================================
     */
    useEffect(() => {
        const token = localStorage.getItem("token");
        const role = localStorage.getItem("role");

        if (!token) {
            navigate("/login");
            return;
        }

        if (role !== "ADMIN") {
            Swal.fire({
                icon: "warning",
                title: "Access Denied",
                text: "Only administrators can access this dashboard.",
                background: "#0f172a",
                color: "#ffffff",
                confirmButtonColor: "#06b6d4"
            }).then(() => {
                navigate("/apply");
            });
            return;
        }

        loadDashboard();
    }, [navigate]);

    /*
     * =====================================================
     * RENDERING BOUNDARY GUARD
     * =====================================================
     */
    if (!analytics || !summary) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-cyan-400 mx-auto"></div>
                    <h2 className="text-white text-3xl mt-6">Loading Dashboard...</h2>
                    <p className="text-slate-400 mt-2">Fetching backend core analytics and generating insights</p>
                </div>
            </div>
        );
    }

    return (
        <DashboardLayout
            sidebar={<Sidebar />}
            header={
                <DashboardHeader
                    analytics={dashboardSummary}
                    summary={dashboardSummary}
                    applications={filteredApplications}
                    onRefresh={loadDashboard}
                />
            }
        >
            <DashboardFilters filters={filters} setFilters={setFilters} />

            {/* ===================== TIER 1 · PS5 CORE: where → why → act ===================== */}

            <div id="section-dashboard" className="mt-8 scroll-mt-6">
                <DashboardCards analytics={dashboardSummary} />
            </div>

            <div className="mt-8">
                <ActionCenter
                    summary={dashboardSummary}
                    insight={aiInsight}
                    abandonerCount={abandoners.length}
                />
            </div>

            <div id="section-analytics" className="mt-8 scroll-mt-6">
                <JourneyFunnel analytics={dashboardSummary} />
            </div>

            <div className="grid grid-cols-2 gap-8 mt-8">
                <DropOffAnalysis summary={dashboardSummary} />
                <CustomerSegmentCard summary={dashboardSummary} />
            </div>

            <div className="mt-8">
                <AbandonerList applications={applications} events={events} search={filters.search} />
            </div>

            <div id="section-applications" className="mt-8 scroll-mt-6">
                <RecentApplications
                    applications={filteredApplications}
                    events={events}
                    search={filters.search}
                />
            </div>

            {/* ===================== TIER 2 · INSIGHTS ===================== */}

            <div id="section-ai-insights" className="grid grid-cols-2 gap-8 mt-8 scroll-mt-6">
                <ExecutiveSummary summary={dashboardSummary} insight={aiInsight} />
                <BusinessRecommendation summary={dashboardSummary} insight={aiInsight} />
            </div>

            <div className="mt-8">
                <AIInsightCard insight={aiInsight} />
            </div>

            {/* ===================== TIER 3 · SUPPORTING PORTFOLIO ANALYTICS ===================== */}

            <div className="grid grid-cols-2 gap-8 mt-8">
                <PredictionPieChart applications={filteredApplications} />
                <ApprovalGauge summary={dashboardSummary} />
            </div>

            <div className="grid grid-cols-2 gap-8 mt-8">
                <EmploymentBarChart applications={filteredApplications} />
                <RiskAnalysisCard applications={filteredApplications} />
            </div>

            <div className="grid grid-cols-2 gap-8 mt-8">
                <IncomeStatistics summary={dashboardSummary} />
                <LoanStatistics summary={dashboardSummary} />
            </div>

            <div className="mt-8">
                <ApplicationTrendChart applications={filteredApplications} />
            </div>
        </DashboardLayout>
    );
}

export default Dashboard;