import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import { login } from "../services/authService";

function Login() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({

        email: "",
        password: ""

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

    setLoading(true);

    try {

        const response = await login(formData);

        if (response.success) {

            await Swal.fire({

    icon: "success",

    title: "Welcome Back 👋",

    html: `
        <div style="font-size:16px">
            Hello <b>${response.fullName}</b><br/><br/>
            Logged in as <b>${response.role}</b>
        </div>
    `,

    background: "#0f172a",

    color: "#ffffff",

    confirmButtonColor: "#06b6d4"

});

if (response.role === "ADMIN") {

    navigate("/dashboard");

} else {

    navigate("/apply");

}

        }

    }
    catch (err) {

        const message =
            err.response?.data?.message ||
            "Login failed";

        if (message === "User not found.") {

            Swal.fire({

                icon: "warning",

                title: "Account Not Found",

html: `
<div style="font-size:16px">
No account exists with this email.<br/><br/>
Please create an account first.
</div>
`,

                background: "#0f172a",

                color: "#fff",

                confirmButtonColor: "#06b6d4"

            }).then(() => {

                navigate("/register");

            });

        }

        else if (message === "Invalid password.") {

            Swal.fire({

                icon: "error",

                title: "Incorrect Password",

                text: "Please enter the correct password.",

                background: "#0f172a",

                color: "#fff",

                confirmButtonColor: "#06b6d4"

            });

        }

        else {

            Swal.fire({

                icon: "error",

                title: "Login Failed",

                text: message,

                background: "#0f172a",

                color: "#fff",

                confirmButtonColor: "#06b6d4"

            });

        }

    }
    finally {

        setLoading(false);

    }

};

    return (

        <div className="min-h-screen flex items-center justify-center bg-slate-950">

            <div className="w-full max-w-md bg-slate-900 rounded-2xl shadow-xl p-8">

                <h1 className="text-4xl font-bold text-center text-cyan-400">

                    FlowSense AI

                </h1>

                <p className="text-center text-slate-400 mt-2">

                    Sign in to continue

                </p>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 mt-8"
                >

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

                            className="w-full mt-2 rounded-lg bg-slate-800 text-white border border-slate-700 px-4 py-3 outline-none focus:border-cyan-500"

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

                            className="w-full mt-2 rounded-lg bg-slate-800 text-white border border-slate-700 px-4 py-3 outline-none focus:border-cyan-500"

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

                        className="w-full bg-cyan-500 hover:bg-cyan-600 py-3 rounded-lg text-white font-bold"

                    >

                        {loading ? "Signing In..." : "Login"}

                    </button>

                </form>

                <div className="text-center mt-6 text-slate-400">

                    Don't have an account?

                    <Link

                        to="/register"

                        className="text-cyan-400 ml-2"

                    >

                        Register

                    </Link>

                </div>

            </div>

        </div>

    );

}

export default Login;