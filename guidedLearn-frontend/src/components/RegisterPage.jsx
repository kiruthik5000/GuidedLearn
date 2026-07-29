import React, { useState } from "react";
import api from "../config/api";
import { useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api.post("/api/auth/register", {
        username,
        email,
        password
      });

      setSuccess("Account registered successfully! Redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full h-screen bg-background text-on-background relative overflow-hidden">
      {/* Dynamic Background Glow Orbs */}
      <div className="glow-orb w-[500px] h-[500px] bg-primary/10 top-[-200px] left-[-200px] animate-float-1" />
      <div className="glow-orb w-[600px] h-[600px] bg-secondary/5 bottom-[-300px] right-[-200px] animate-float-2" />

      {/* Left Side: Illustration / Brand */}
      <div className="hidden lg:flex w-1/2 relative bg-surface-container-lowest flex-col justify-center items-center overflow-hidden border-r border-outline-variant/20">
        {/* Background Grid Grid-lines */}
        <div className="absolute inset-0 grid-bg opacity-40 z-0"></div>
        {/* Inner floating orbs */}
        <div className="absolute w-[300px] h-[300px] bg-primary/10 rounded-full blur-[80px] top-[20%] left-[20%] animate-float-1"></div>
        <div className="absolute w-[350px] h-[350px] bg-secondary/5 rounded-full blur-[100px] bottom-[20%] right-[10%] animate-float-2"></div>
        
        {/* Content Overlay */}
        <div className="relative z-10 px-10 text-center max-w-lg space-y-6">
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center animate-float">
              <span className="material-symbols-outlined text-[48px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-on-surface tracking-tight">Start Learning.</h1>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Create an account with GuidedLearn to construct customized paths, save your progress, and learn efficiently.
          </p>
        </div>
      </div>

      {/* Right Side: Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-transparent relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="w-full max-w-md z-10">
          {/* Mobile Brand Header */}
          <div className="lg:hidden mb-8 text-center">
            <span className="material-symbols-outlined text-[48px] text-primary mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
            <h1 className="text-2xl font-bold text-on-surface">GuidedLearn</h1>
          </div>

          <div className="glass-panel rounded-xl p-8 shadow-2xl relative overflow-hidden">
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-on-surface mb-1">Create Account</h2>
              <p className="text-sm text-on-surface-variant">Sign up to get started.</p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-error-container/20 border border-error/50 rounded-lg text-error text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-secondary-container/20 border border-secondary/50 rounded-lg text-secondary text-sm">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2" htmlFor="username">
                  Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-outline text-[20px]">person</span>
                  </div>
                  <input
                    className="block w-full pl-10 pr-3 py-2.5 border border-outline-variant rounded-lg bg-surface-container text-on-surface placeholder-outline/70 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors text-sm"
                    id="username"
                    placeholder="john_doe"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2" htmlFor="email">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-outline text-[20px]">mail</span>
                  </div>
                  <input
                    className="block w-full pl-10 pr-3 py-2.5 border border-outline-variant rounded-lg bg-surface-container text-on-surface placeholder-outline/70 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors text-sm"
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-outline text-[20px]">lock</span>
                  </div>
                  <input
                    className="block w-full pl-10 pr-3 py-2.5 border border-outline-variant rounded-lg bg-surface-container text-on-surface placeholder-outline/70 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors text-sm"
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-on-primary bg-primary hover:bg-inverse-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200 active:scale-[0.98] disabled:opacity-50"
                >
                  {loading ? "Registering..." : "Register"}
                </button>
              </div>
            </form>

            <div className="mt-6 text-center text-sm text-on-surface-variant">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-primary hover:underline font-semibold transition-colors"
              >
                Log In
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
