import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import { register } from "../services/authService";

function Register() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({

        fullName: "",
        email: "",
        password: "",
        confirmPassword: ""

    });

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const handleChange = (e) => {

        setFormData({

            ...formData,

            [e.target.name]: e.target.value

        });

    };

    const handleSubmit = async (e) => {

    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {

        Swal.fire({
            icon: "warning",
            title: "Password Mismatch",
            text: "Password and Confirm Password must be the same.",
            background: "#0f172a",
            color: "#fff",
            confirmButtonColor: "#06b6d4"
        });

        return;
    }

    setLoading(true);

    try {

        const response = await register({

            fullName: formData.fullName,
            email: formData.email,
            password: formData.password

        });

        if (response.success) {

            await Swal.fire({

                icon: "success",
                title: "🎉 Registration Successful",
                html: `
                    <b>Welcome ${response.fullName}</b><br><br>
                    Your account has been created successfully.
                `,
                background: "#0f172a",
                color: "#fff",
                confirmButtonColor: "#06b6d4"

            });

            await Swal.fire({

    icon: "success",

    title: "Registration Successful",

    text: "Please login using your new account.",

    background: "#0f172a",

    color: "#fff",

    confirmButtonColor: "#06b6d4"

});

navigate("/login");

        }

    } catch (err) {

        const status = err.response?.status;
        const message = err.response?.data?.message;

        if (status === 409 || message === "Email already registered.") {

            Swal.fire({

                icon: "warning",
                title: "Email Already Registered",
                html: `
                    An account already exists with this email.<br><br>
                    Please login instead.
                `,
                background: "#0f172a",
                color: "#fff",
                confirmButtonColor: "#06b6d4"

            }).then(() => {

                navigate("/login");

            });

        } else {

            Swal.fire({

                icon: "error",
                title: "Registration Failed",
                text: message || "Something went wrong.",
                background: "#0f172a",
                color: "#fff",
                confirmButtonColor: "#06b6d4"

            });

        }

    } finally {

        setLoading(false);

    }

};

    return (

        <div className="min-h-screen flex items-center justify-center bg-slate-950">

            <div className="w-full max-w-md bg-slate-900 rounded-2xl shadow-xl p-8">

                <h1 className="text-4xl font-bold text-center text-cyan-400">

                    Create Account

                </h1>

                <p className="text-center text-slate-400 mt-2">

                    Join FlowSense AI

                </p>

                <form

                    onSubmit={handleSubmit}

                    className="space-y-5 mt-8"

                >

                    <div>

                        <label className="text-white">

                            Full Name

                        </label>

                        <input

                            type="text"

                            name="fullName"

                            value={formData.fullName}

                            onChange={handleChange}

                            required

                            className="w-full mt-2 rounded-lg bg-slate-800 border border-slate-700 text-white px-4 py-3"

                        />

                    </div>

                    <div>

                        <label className="text-white">

                            Email

                        </label>

                        <input

                            type="email"

                            name="email"

                            value={formData.email}

                            onChange={handleChange}

                            required

                            className="w-full mt-2 rounded-lg bg-slate-800 border border-slate-700 text-white px-4 py-3"

                        />

                    </div>

                    <div>

                        <label className="text-white">

                            Password

                        </label>

                        <input

                            type="password"

                            name="password"

                            value={formData.password}

                            onChange={handleChange}

                            required

                            className="w-full mt-2 rounded-lg bg-slate-800 border border-slate-700 text-white px-4 py-3"

                        />

                    </div>

                    <div>

                        <label className="text-white">

                            Confirm Password

                        </label>

                        <input

                            type="password"

                            name="confirmPassword"

                            value={formData.confirmPassword}

                            onChange={handleChange}

                            required

                            className="w-full mt-2 rounded-lg bg-slate-800 border border-slate-700 text-white px-4 py-3"

                        />

                    </div>

                    {error && (

                        <div className="bg-red-500/20 border border-red-500 rounded-lg p-3 text-red-300">

                            {error}

                        </div>

                    )}

                    <button

                        type="submit"

                        disabled={loading}

                        className="w-full bg-green-600 hover:bg-green-700 rounded-lg py-3 text-white font-bold"

                    >

                        {loading

                            ? "Creating Account..."

                            : "Register"}

                    </button>

                </form>

                <div className="text-center mt-6 text-slate-400">

                    Already have an account?

                    <Link

                        to="/login"

                        className="ml-2 text-cyan-400"

                    >

                        Login

                    </Link>

                </div>

            </div>

        </div>

    );

}

export default Register;