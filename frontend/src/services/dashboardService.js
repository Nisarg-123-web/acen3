import axios from "axios";

// const API_BASE_URL = "http://localhost:8080/api";
const API_BASE_URL = import.meta.env.VITE_API_URL;

/*
 * ==========================================================
 * AXIOS INSTANCE
 * ==========================================================
 */
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

/*
 * ==========================================================
 * JWT REQUEST INTERCEPTOR
 * ==========================================================
 */
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

/*
 * ==========================================================
 * JWT RESPONSE INTERCEPTOR
 * ==========================================================
 */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("role");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

/*
 * ==========================================================
 * DASHBOARD SUMMARY
 * ==========================================================
 */
export const getDashboardSummary = async () => {
    // Rich business + drop-off summary (DashboardAnalyticsService)
    const response = await api.get("/dashboard/summary");
    return response.data;
};

/*
 * ==========================================================
 * DASHBOARD ANALYTICS
 * ==========================================================
 */
export const getAnalytics = async () => {
    const response = await api.get("/analytics");
    return response.data;
};

/*
 * ==========================================================
 * APPLICATIONS
 * ==========================================================
 */
export const getApplications = async () => {
    const response = await api.get("/applications");
    return response.data;
};

export const getApplicationById = async (id) => {
    const response = await api.get(`/applications/${id}`);
    return response.data;
};

/*
 * ==========================================================
 * CUSTOMER JOURNEY
 * ==========================================================
 */
export const getJourneyEvents = async () => {
    const response = await api.get("/events");
    return response.data;
};

/*
 * ==========================================================
 * MACHINE LEARNING METRICS
 * ==========================================================
 */
export const getModelMetrics = async () => {
    const response = await axios.get(
        "http://127.0.0.1:8000/metrics"
    );
    return response.data;
};

/*
 * ==========================================================
 * GEMINI EXECUTIVE SUMMARY
 * ==========================================================
 */
export const getAIInsights = async (summary) => {
    const response = await api.post(
        "/ai-insights",
        summary
    );
    return response.data;
};

export default api;