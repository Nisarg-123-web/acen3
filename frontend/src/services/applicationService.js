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
 * JWT INTERCEPTOR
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
 * RESPONSE INTERCEPTOR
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
 * LOAN APPLICATION
 * ==========================================================
 */

export const saveApplication = async (application) => {

    const response = await api.post(
        "/applications",
        application
    );

    return response.data;

};

export const getApplications = async () => {

    const response = await api.get(
        "/applications"
    );

    return response.data;

};

export const getApplicationById = async (id) => {

    const response = await api.get(
        `/applications/${id}`
    );

    return response.data;

};

/*
 * ==========================================================
 * DIRECT GEMINI ANALYSIS (OPTIONAL)
 * ==========================================================
 */

export const analyzeApplication = async (application) => {

    const response = await api.post(
        "/ai/analyze",
        application
    );

    return response.data;

};

/*
 * ==========================================================
 * CUSTOMER JOURNEY
 * ==========================================================
 */

export const saveJourneyEvent = async (event) => {

    const response = await api.post(
        "/events",
        event
    );

    return response.data;

};

export const getJourneyEvents = async () => {

    const response = await api.get(
        "/events"
    );

    return response.data;

};

/*
 * ==========================================================
 * DASHBOARD ANALYTICS
 * ==========================================================
 */

export const getJourneyAnalytics = async () => {

    const response = await api.get(
        "/analytics"
    );

    return response.data;

};

/*
 * ==========================================================
 * EXPORT AXIOS INSTANCE
 * ==========================================================
 */

export default api;