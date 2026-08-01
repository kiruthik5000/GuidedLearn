import React, { useState } from "react";
import api from "../config/api";
import { useNavigate } from "react-router-dom";

export default function RegisterPage({ showToast }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const errors = {};
    if (!username.trim()) {
      errors.username = "Username is required";
    } else if (username.trim().length < 3) {
      errors.username = "Username must be at least 3 characters";
    }

    if (!email.trim()) {
      errors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    if (!validate()) return;

    setLoading(true);

    try {
      await api.post("/api/auth/register", {
        username: username.trim(),
        email: email.trim(),
        password
      });

      setSuccessMsg("Account created successfully! Redirecting to sign in...");
      if (showToast) showToast("Account registered! Please log in.", "success", "bottom-right");
      
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Registration failed. Username or email may already exist.";
      setFormError(msg);
      if (showToast) showToast(msg, "error", "top-center");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-background text-on-background relative overflow-hidden">
      {/* Background Grid Accent */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      {/* Left Side: Brand & Precision Manifesto */}
      <div className="hidden lg:flex w-1/2 relative bg-surface-container-low flex-col justify-between p-12 overflow-hidden border-r border-outline-variant/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary font-mono font-bold text-lg">
            GL
          </div>
          <span className="text-xl font-bold tracking-tight text-on-surface">GuidedLearn</span>
        </div>

        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-xs font-mono text-secondary uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
            Structured Pathway Creator
          </div>
          <h1 className="text-4xl font-extrabold text-on-surface tracking-tight leading-tight">
            Start building your personal developer curriculum.
          </h1>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Create an account to unlock custom roadmaps, track module milestones, and run interactive coding evaluations.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-on-surface-variant border-t border-outline-variant/40 pt-4">
          <span>ENROLLMENT: OPEN</span>
          <span>FREE FOREVER</span>
        </div>
      </div>

      {/* Right Side: Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Header */}
          <div className="lg:hidden text-center space-y-2 mb-6">
            <div className="inline-flex w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 items-center justify-center text-primary font-mono font-bold text-xl mx-auto">
              GL
            </div>
            <h1 className="text-2xl font-bold text-on-surface">GuidedLearn</h1>
          </div>

          <div className="bg-surface-container rounded-2xl p-8 shadow-xl relative overflow-hidden border border-outline-variant">
            <div className="mb-6 space-y-1">
              <h2 className="text-2xl font-bold text-on-surface tracking-tight">Create Account</h2>
              <p className="text-sm text-on-surface-variant">Sign up to start your structured learning journey.</p>
            </div>

            {/* Error Alert */}
            {formError && (
              <div role="alert" className="mb-6 p-4 bg-error-container/40 border border-error/50 rounded-xl text-on-error-container flex items-start gap-3 text-sm animate-fade-in">
                <span className="material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5">error</span>
                <div className="space-y-1">
                  <p className="font-semibold text-error">Registration Failed</p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{formError}</p>
                </div>
              </div>
            )}

            {/* Success Alert */}
            {successMsg && (
              <div role="status" className="mb-6 p-4 bg-success-container/40 border border-primary/50 rounded-xl text-on-primary-container flex items-start gap-3 text-sm animate-fade-in">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">check_circle</span>
                <p className="text-xs text-on-surface leading-relaxed font-semibold">{successMsg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Username Field */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1.5" htmlFor="username">
                  Username <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px]">person</span>
                  </div>
                  <input
                    id="username"
                    type="text"
                    className={`block w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container border text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none transition-all text-sm ${
                      fieldErrors.username
                        ? "border-error focus:ring-2 focus:ring-error/40"
                        : "border-outline-variant/80 focus:border-primary focus:ring-2 focus:ring-primary/30"
                    }`}
                    placeholder="e.g. dev_coder"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (fieldErrors.username) setFieldErrors(prev => ({ ...prev, username: null }));
                    }}
                  />
                </div>
                {fieldErrors.username && (
                  <p className="mt-1 text-xs text-error flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    {fieldErrors.username}
                  </p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1.5" htmlFor="email">
                  Email Address <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px]">mail</span>
                  </div>
                  <input
                    id="email"
                    type="email"
                    className={`block w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container border text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none transition-all text-sm ${
                      fieldErrors.email
                        ? "border-error focus:ring-2 focus:ring-error/40"
                        : "border-outline-variant/80 focus:border-primary focus:ring-2 focus:ring-primary/30"
                    }`}
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: null }));
                    }}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-error flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-1.5" htmlFor="password">
                  Password <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px]">lock</span>
                  </div>
                  <input
                    id="password"
                    type="password"
                    className={`block w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container border text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none transition-all text-sm ${
                      fieldErrors.password
                        ? "border-error focus:ring-2 focus:ring-error/40"
                        : "border-outline-variant/80 focus:border-primary focus:ring-2 focus:ring-primary/30"
                    }`}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: null }));
                    }}
                  />
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-error flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl shadow-lg text-sm font-semibold text-on-primary bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-200 active:scale-[0.98] disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-outline-variant/40 pt-4 text-center text-sm text-on-surface-variant">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-primary hover:underline font-semibold transition-colors inline-flex items-center gap-0.5"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

