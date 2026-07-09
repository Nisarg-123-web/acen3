import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import { logout } from "../services/authService";

import ProgressBar from "../components/ProgressBar";
import PersonalForm from "../components/PersonalForm";
import ProfileForm from "../components/ProfileForm";
import EmploymentForm from "../components/EmploymentForm";
import LoanForm from "../components/LoanForm";
import ReviewForm from "../components/ReviewForm";

import {
    saveApplication,
    saveJourneyEvent
} from "../services/applicationService";

function LoanApplication() {
    const navigate = useNavigate();

    /*
     * ======================================================
     * STATE MANAGEMENT
     * ======================================================
     */
    const [step, setStep] = useState(1);
    const [loadingAI, setLoadingAI] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState("Preparing Application...");
    const [applicationResult, setApplicationResult] = useState(null);
    const [timelineStep, setTimelineStep] = useState(0);

    /*
     * ======================================================
     * FORM DATA
     * ======================================================
     */
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        gender: "",
        married: "",
        education: "",
        creditHistory: "",
        employmentType: "",
        monthlyIncome: "",
        loanAmount: "",
        loanPurpose: "",
        loanTenure: ""
    });

    /*
     * ======================================================
     * AI TIMELINE STEPS
     * ======================================================
     */
    const aiSteps = [
        "Submitting Loan Application...",
        "Analysing applicant profile...",
        "Checking Employment Stability...",
        "Evaluating Credit History...",
        "Detecting Fraud Indicators...",
        "Assessing Financial Risk...",
        "Generating Loan Recommendation...",
        "Calling ML Model...",
        "Calculating Approval Probability...",
        "Saving Decision..."
    ];

    /*
     * ======================================================
     * LOADING TIMELINE ANIMATION TRACKER
     * ======================================================
     */
    useEffect(() => {
        if (!loadingAI) return;

        let index = 0;
        const interval = setInterval(() => {
            if (index < aiSteps.length) {
                setLoadingMessage(aiSteps[index]);
                setTimelineStep(index);
                index++;
            }
        }, 700);

        return () => clearInterval(interval);
    }, [loadingAI]);

    /*
     * ======================================================
     * REAL-TIME DRAFT MONITORING ENGINE (AUTO-SAVE)
     * ======================================================
     */
    useEffect(() => {
        // FIXED: Loosened validation safety gate so typing metrics across ANY step can execute auto-saves
        if (!formData.fullName && !formData.email && !formData.employmentType && !formData.loanAmount) return;

        const delayDebounceFn = setTimeout(async () => {
            const currentStepMapping = {
                1: "PERSONAL_DETAILS_DRAFT",
                2: "PROFILE_DETAILS_DRAFT",
                3: "EMPLOYMENT_DETAILS_DRAFT",
                4: "LOAN_DETAILS_DRAFT",
                5: "APPLICATION_REVIEW"
            };

            try {
                // Captures structural value entries on active screen environments before exit triggers
                await saveJourneyEvent({
                    customerName: formData.fullName || "Anonymous Applicant",
                    eventName: `Draft Auto-Saved - Value Snapshot`,
                    stepNumber: step,
                    metaData: {
                        ...formData,
                        currentFunnelStatus: currentStepMapping[step],
                        lastActiveField: "Input Sync"
                    }
                });
            } catch (error) {
                console.error("Draft telemetry tracking sync pipeline failed:", error);
            }
        }, 1500); // 1.5-second debounce buffer zone

        return () => clearTimeout(delayDebounceFn);
    }, [formData, step]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleLogout = async () => {
        logout();
        await Swal.fire({
            icon: "success",
            title: "Logged Out",
            text: "You have been logged out successfully.",
            timer: 1500,
            showConfirmButton: false,
            background: "#0f172a",
            color: "#ffffff"
        });
        navigate("/login");
    };

    /*
     * ======================================================
     * CLIENT FORM VALIDATIONS
     * ======================================================
     */
    const validateStep = () => {
        switch (step) {
            case 1:
                if (!formData.fullName.trim()) {
                    Swal.fire("Validation", "Please enter Full Name.", "warning");
                    return false;
                }
                if (!formData.email.includes("@")) {
                    Swal.fire("Validation", "Enter a valid Email Address.", "warning");
                    return false;
                }
                if (formData.phone.length !== 10) {
                    Swal.fire("Validation", "Phone number must contain 10 digits.", "warning");
                    return false;
                }
                break;

            case 2:
                if (!formData.gender || !formData.married || !formData.education || !formData.creditHistory) {
                    Swal.fire("Validation", "Complete all profile details.", "warning");
                    return false;
                }
                break;

            case 3:
                if (!formData.employmentType) {
                    Swal.fire("Validation", "Select Employment Type.", "warning");
                    return false;
                }
                if (Number(formData.monthlyIncome) <= 0) {
                    Swal.fire("Validation", "Monthly Income should be greater than zero.", "warning");
                    return false;
                }
                break;

            case 4:
                if (Number(formData.loanAmount) <= 0) {
                    Swal.fire("Validation", "Loan Amount should be greater than zero.", "warning");
                    return false;
                }
                if (!formData.loanPurpose) {
                    Swal.fire("Validation", "Select Loan Purpose.", "warning");
                    return false;
                }
                if (Number(formData.loanTenure) <= 0) {
                    Swal.fire("Validation", "Loan Tenure is required.", "warning");
                    return false;
                }
                break;

            default:
                break;
        }
        return true;
    };

    /*
     * ======================================================
     * NAVIGATION ACTION ROUTERS
     * ======================================================
     */
    const nextStep = async () => {
        if (!validateStep()) return;

        const eventNames = {
            1: "Personal Details Completed",
            2: "Profile Details Completed",
            3: "Employment Details Completed",
            4: "Loan Details Completed"
        };

        try {
            // Fires an explicit milestone status update when clicking "Next"
            await saveJourneyEvent({
                customerName: formData.fullName || "Anonymous",
                eventName: eventNames[step],
                stepNumber: step,
                metaData: {
                    ...formData,
                    completedStepContext: step
                }
            });
        }
        catch (error) {
            console.error("Step navigation logging event failed:", error);
        }

        if (step < 5) {
            setStep(step + 1);
        }
    };

    const previousStep = () => {
        if (step > 1) {
            setStep(step - 1);
        }
    };

    /*
     * ======================================================
     * SUBMIT HANDLER
     * ======================================================
     */
    const handleSubmit = async () => {
        try {
            setLoadingAI(true);
            setTimelineStep(0);

            await saveJourneyEvent({
                customerName: formData.fullName || "Anonymous",
                eventName: "Application Submitted",
                stepNumber: 5,
                metaData: {
                    ...formData,
                    submissionStatus: "FINALIZED"
                }
            });

            const response = await saveApplication(formData);
            setApplicationResult(response);

            setFormData({
                fullName: "",
                email: "",
                phone: "",
                gender: "",
                married: "",
                education: "",
                creditHistory: "",
                employmentType: "",
                monthlyIncome: "",
                loanAmount: "",
                loanPurpose: "",
                loanTenure: ""
            });
            setStep(1);
        }
        catch (error) {
            console.error(error);
            Swal.fire({
                icon: "error",
                title: "Submission Failed",
                text: "Unable to process your application securely.",
                background: "#0f172a",
                color: "#ffffff"
            });
        }
        finally {
            setLoadingAI(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-8">
            <div className="bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl p-10">
                <ProgressBar step={step} totalSteps={5} />

                <div className="flex justify-between items-center mt-8 mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-cyan-400">Loan Application</h1>
                        <p className="text-slate-400 mt-2">Step {step} of 5</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-lg text-white font-semibold transition-colors"
                    >
                        Logout
                    </button>
                </div>

                {step === 1 && <PersonalForm formData={formData} handleChange={handleChange} />}
                {step === 2 && <ProfileForm formData={formData} handleChange={handleChange} />}
                {step === 3 && <EmploymentForm formData={formData} handleChange={handleChange} />}
                {step === 4 && <LoanForm formData={formData} handleChange={handleChange} />}
                {step === 5 && <ReviewForm formData={formData} />}

                <div className="flex justify-between mt-10">
                    {step > 1 ? (
                        <button onClick={previousStep} className="px-8 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors">
                            Previous
                        </button>
                    ) : (
                        <div />
                    )}

                    {step < 5 ? (
                        <button onClick={nextStep} className="px-8 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white font-semibold transition-colors">
                            Next
                        </button>
                    ) : (
                        <button onClick={handleSubmit} className="px-8 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold transition-colors">
                            Submit Application
                        </button>
                    )}
                </div>
            </div>

            {/* AI LOADING OVERLAY */}
            {loadingAI && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div className="bg-slate-900 rounded-2xl p-8 w-[500px] max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-cyan-400 mx-auto"></div>
                        <h2 className="text-center text-2xl text-white font-bold mt-6">Loan Evaluation</h2>
                        <p className="text-center text-cyan-400 mt-3 font-medium">{loadingMessage}</p>
                        <div className="mt-8 space-y-3">
                            {aiSteps.map((item, index) => (
                                <div
                                    key={index}
                                    className={`flex items-center gap-3 text-sm transition-colors duration-300 ${
                                        timelineStep > index
                                            ? "text-green-400 font-medium"
                                            : timelineStep === index
                                                ? "text-cyan-400 font-bold animate-pulse"
                                                : "text-slate-500"
                                    }`}
                                // ... lines omitted for clarity
                                >
                                    <div className="w-2.5 h-2.5 rounded-full bg-current" />
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* AI DECISION RESULT POPUP */}
            {applicationResult && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-900 rounded-2xl shadow-2xl w-full max-w-4xl p-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center border-b border-slate-800 pb-5">
                            <div>
                                <h1 className="text-3xl font-bold text-cyan-400">Loan Assessment</h1>
                                <p className="text-slate-400 mt-2">Generated by FlowSense Decision Engine + ML Prediction Model</p>
                            </div>
                            <div>
                                <span className={`px-6 py-2.5 rounded-full font-bold text-lg shadow-md ${
                                    applicationResult.prediction === "Approved" ? "bg-green-600 text-white" : "bg-red-600 text-white"
                                }`}>
                                    {applicationResult.prediction}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-8">
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700/50">
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Decision Confidence</p>
                                <h2 className="text-3xl font-bold text-cyan-400 mt-2">{applicationResult.confidenceScore ?? 0}%</h2>
                            </div>
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700/50">
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">ML Probability</p>
                                <h2 className="text-3xl font-bold text-green-400 mt-2">{(applicationResult.probability ?? 0).toFixed(1)}%</h2>
                            </div>
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700/50">
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Risk Score</p>
                                <h2 className={`text-2xl font-bold mt-2.5 ${
                                    applicationResult.riskScore === "Low" ? "text-green-400" : applicationResult.riskScore === "Medium" ? "text-yellow-400" : "text-red-400"
                                }`}>
                                    {applicationResult.riskScore}
                                </h2>
                            </div>
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700/50">
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Fraud Risk</p>
                                <h2 className={`text-2xl font-bold mt-2.5 ${
                                    applicationResult.fraudRisk === "Low" ? "text-green-400" : applicationResult.fraudRisk === "Medium" ? "text-yellow-400" : "text-red-400"
                                }`}>
                                    {applicationResult.fraudRisk}
                                </h2>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700/50">
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Recommended Loan</p>
                                <h2 className="text-2xl font-bold text-white mt-2">₹ {(applicationResult.recommendedLoanAmount ?? 0).toLocaleString("en-IN")}</h2>
                            </div>
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700/50">
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Estimated EMI</p>
                                <h2 className="text-2xl font-bold text-white mt-2">₹ {(applicationResult.estimatedEmi ?? 0).toLocaleString("en-IN")}</h2>
                            </div>
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700/50">
                                <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Decision Source</p>
                                <h2 className="text-2xl font-bold text-cyan-400 mt-2">{applicationResult.decisionSource}</h2>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="text-cyan-400 text-xl font-bold flex items-center gap-2">Decision Reasoning</h3>
                            <div className="bg-slate-800/60 border border-slate-700/30 rounded-xl p-5 mt-3">
                                <p className="text-slate-200 leading-7 text-sm">{applicationResult.reasoning}</p>
                            </div>
                        </div>

                        <div className="mt-8">
                            <h3 className="text-cyan-400 text-xl font-bold flex items-center gap-2">📋 Strategy Suggestions</h3>
                            <div className="bg-slate-800/60 border border-slate-700/30 rounded-xl p-5 mt-3">
                                <pre className="text-slate-200 whitespace-pre-wrap text-sm font-sans leading-6">{applicationResult.suggestions}</pre>
                            </div>
                        </div>

                        <div className="flex justify-end mt-10 border-t border-slate-800 pt-5">
                            <button onClick={() => setApplicationResult(null)} className="bg-cyan-500 hover:bg-cyan-600 px-8 py-3 rounded-xl text-white font-bold transition-colors shadow-lg">
                                Close Assessment
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default LoanApplication;