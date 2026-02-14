import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import car from "../assets/car.jpg";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:4000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registration failed");
        return;
      }

      navigate("/login");
    } catch (err) {
      setError("Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      <div className="flex shadow-2xl rounded-2xl overflow-hidden border border-blue-900">

        {/* FORM */}
        <div className="flex flex-col justify-center gap-6 p-12 w-[420px] bg-slate-900 text-slate-100">
          <h1 className="text-3xl font-bold text-blue-200 text-center">
            Create Account
          </h1>

          <p className="text-blue-400 text-sm text-center">
            Join us and start exploring premium cars
          </p>

          {error && (
            <p className="text-red-400 text-sm text-center font-semibold">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* NAME */}
            <div className="flex flex-col gap-1">
              <label className="text-sm text-blue-300">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="John Doe"
                className="rounded-md p-2 bg-slate-800 border border-blue-900 outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* EMAIL */}
            <div className="flex flex-col gap-1">
              <label className="text-sm text-blue-300">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="rounded-md p-2 bg-slate-800 border border-blue-900 outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* PASSWORD */}
            <div className="flex flex-col gap-1">
              <label className="text-sm text-blue-300">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter password"
                className="rounded-md p-2 bg-slate-800 border border-blue-900 outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="flex flex-col gap-1">
              <label className="text-sm text-blue-300">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Re-enter password"
                className="rounded-md p-2 bg-slate-800 border border-blue-900 outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 py-2 rounded-md bg-blue-700 hover:bg-blue-800 transition text-white font-semibold disabled:opacity-50"
            >
              {loading ? "Creating..." : "Register"}
            </button>
          </form>

          {/* LOGIN LINK */}
          <p className="text-sm text-center text-blue-400">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-300 hover:underline">
              Login
            </Link>
          </p>
        </div>

        {/* IMAGE */}
        <div className="hidden xl:block">
          <img
            src={car}
            alt="car"
            className="h-full w-[480px] object-cover opacity-90"
          />
        </div>
      </div>
    </section>
  );
}
