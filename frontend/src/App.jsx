import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import LoanApplication from "./pages/LoanApplication";
import Dashboard from "./pages/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {

    return (

        <Routes>

            {/* Public */}

            <Route path="/" element={<LandingPage />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            {/* USER + ADMIN */}

            <Route
                path="/apply"
                element={
                    <ProtectedRoute>
                        <LoanApplication />
                    </ProtectedRoute>
                }
            />

            {/* ADMIN ONLY */}

            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute role="ADMIN">
                        <Dashboard />
                    </ProtectedRoute>
                }
            />

        </Routes>

    );

}

export default App;