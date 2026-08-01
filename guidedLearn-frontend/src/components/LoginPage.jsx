import React, { useState } from "react";
import api from "../config/api";
import { useNavigate } from "react-router-dom";

export default function LoginPage({ onLoginSuccess }) {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const errors = {};
    if (!usernameOrEmail.trim()) {
      errors.usernameOrEmail = "Username or email is required";
    }
    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 4) {
      errors.password = "Password must be at least 4 characters";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    
    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", {
        usernameOrEmail: usernameOrEmail.trim(),
        password
      });

      onLoginSuccess(response.data.user);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Invalid credentials. Please verify your username and password.";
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-mono text-primary uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Interactive Path Canvas
          </div>
          <h1 className="text-4xl font-extrabold text-on-surface tracking-tight leading-tight">
            Master engineering skills with winding roadmaps.
          </h1>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Follow structured paths, complete interactive module evaluations, and track your progress with precision analytics.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-on-surface-variant border-t border-outline-variant/40 pt-4">
          <span>SYSTEM STATUS: OPERATIONAL</span>
          <span>v2.4.0</span>
        </div>
      </div>

      {/* Right Side: Login Form */}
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
              <h2 className="text-2xl font-bold text-on-surface tracking-tight">Sign In</h2>
              <p className="text-sm text-on-surface-variant">Access your learning roadmaps and evaluations.</p>
            </div>

            {/* Form-level Error Banner */}
            {formError && (
              <div role="alert" className="mb-6 p-4 bg-error-container/40 border border-error/50 rounded-xl text-on-error-container flex items-start gap-3 text-sm animate-fade-in">
                <span className="material-symbols-outlined text-error text-[20px] shrink-0 mt-0.5">error</span>
                <div className="space-y-1">
                  <p className="font-semibold text-error">Authentication Failed</p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{formError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Username / Email Field */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant mb-2" htmlFor="usernameOrEmail">
                  Username or Email <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px]">mail</span>
                  </div>
                  <input
                    id="usernameOrEmail"
                    type="text"
                    className={`block w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container border text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none transition-all text-sm ${
                      fieldErrors.usernameOrEmail
                        ? "border-error focus:ring-2 focus:ring-error/40"
                        : "border-outline-variant/80 focus:border-primary focus:ring-2 focus:ring-primary/30"
                    }`}
                    placeholder="e.g. alex_dev or alex@example.com"
                    value={usernameOrEmail}
                    onChange={(e) => {
                      setUsernameOrEmail(e.target.value);
                      if (fieldErrors.usernameOrEmail) {
                        setFieldErrors(prev => ({ ...prev, usernameOrEmail: null }));
                      }
                    }}
                  />
                </div>
                {fieldErrors.usernameOrEmail && (
                  <p className="mt-1.5 text-xs text-error flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    {fieldErrors.usernameOrEmail}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-mono uppercase tracking-wider text-on-surface-variant" htmlFor="password">
                    Password <span className="text-error">*</span>
                  </label>
                </div>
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
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors(prev => ({ ...prev, password: null }));
                      }
                    }}
                  />
                </div>
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs text-error flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl shadow-lg text-sm font-semibold text-on-primary bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all duration-200 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign In
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-outline-variant/40 pt-4 text-center text-sm text-on-surface-variant">
              New to GuidedLearn?{" "}
              <button
                onClick={() => navigate("/register")}
                className="text-primary hover:underline font-semibold transition-colors inline-flex items-center gap-0.5"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

