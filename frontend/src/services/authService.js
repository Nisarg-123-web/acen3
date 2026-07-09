import axios from "axios";

// const API_URL = "http://localhost:8080/api/auth";
// const API_BASE_URL = import.meta.env.VITE_API_URL;
const API_URL = `${import.meta.env.VITE_API_URL}/auth`;

/*
 * ==========================
 * REGISTER
 * ==========================
 */

export const register = async (userData) => {

    const response = await axios.post(
        `${API_URL}/register`,
        userData
    );

    if (response.data.success) {

        localStorage.setItem(
            "token",
            response.data.token
        );

        localStorage.setItem(
            "role",
            response.data.role
        );

        localStorage.setItem(
            "fullName",
            response.data.fullName
        );

        localStorage.setItem(
            "user",
            JSON.stringify(response.data)
        );

    }

    return response.data;

};

/*
 * ==========================
 * LOGIN
 * ==========================
 */

export const login = async (credentials) => {

    const response = await axios.post(
        `${API_URL}/login`,
        credentials
    );

    if (response.data.success) {

        localStorage.setItem(
            "token",
            response.data.token
        );

        localStorage.setItem(
            "role",
            response.data.role
        );

        localStorage.setItem(
            "fullName",
            response.data.fullName
        );

        localStorage.setItem(
            "user",
            JSON.stringify(response.data)
        );

    }

    return response.data;

};

/*
 * ==========================
 * LOGOUT
 * ==========================
 */

export const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("fullName");
    localStorage.removeItem("user");

};

/*
 * ==========================
 * TOKEN
 * ==========================
 */

export const getToken = () => {

    return localStorage.getItem("token");

};

/*
 * ==========================
 * ROLE
 * ==========================
 */

export const getRole = () => {

    return localStorage.getItem("role");

};

/*
 * ==========================
 * USER
 * ==========================
 */

export const getCurrentUser = () => {

    const user = localStorage.getItem("user");

    return user ? JSON.parse(user) : null;

};

/*
 * ==========================
 * LOGIN STATUS
 * ==========================
 */

export const isLoggedIn = () => {

    return !!localStorage.getItem("token");

};