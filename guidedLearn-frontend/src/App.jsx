import React, { useState, useEffect } from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./components/LandingPage";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import Dashboard from "./components/Dashboard";
import RoadmapView from "./components/RoadmapView";
import QuizView from "./components/QuizView";

function ThemeSwitcher() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("guidedlearn_theme");
    if (savedTheme) return savedTheme;
    if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-dark", "theme-light");
    root.classList.add(`theme-${theme}`);
    localStorage.setItem("guidedlearn_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      <button
        onClick={toggleTheme}
        className="w-11 h-11 rounded-xl bg-surface-container border border-outline-variant shadow-md flex items-center justify-center text-on-surface hover:bg-surface-container-high hover:border-primary/50 transition-all duration-200 active:scale-95"
        title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        <span className="material-symbols-outlined text-xl">
          {theme === "dark" ? "light_mode" : "dark_mode"}
        </span>
      </button>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const syncUserFromStorage = () => {
      try {
        const savedUser = localStorage.getItem("guidedlearn_user");
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        } else {
          setUser(null);
        }
      } catch (e) {
        console.error("Failed to parse saved user from localStorage:", e);
      }
    };

    syncUserFromStorage();
    setLoading(false);

    window.addEventListener("guidedlearn_user_sync", syncUserFromStorage);
    return () => window.removeEventListener("guidedlearn_user_sync", syncUserFromStorage);
  }, []);

  const showToast = (message, type = "success", position = null) => {
    // Default position rules based on alert severity
    const resolvedPosition = position || (
      type === "error" ? "top-center" :
      type === "warning" ? "top-right" :
      type === "info" ? "top-right" : "bottom-right"
    );

    setToast({ message, type, position: resolvedPosition });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const handleLoginSuccess = (userData) => {
    localStorage.setItem("guidedlearn_user", JSON.stringify(userData));
    setUser(userData);
    window.dispatchEvent(new Event("guidedlearn_user_sync"));
    showToast(`Welcome back, ${userData.username}!`, "success");
  };

  const handleUserUpdate = (updatedUserData) => {
    localStorage.setItem("guidedlearn_user", JSON.stringify(updatedUserData));
    setUser(updatedUserData);
    window.dispatchEvent(new Event("guidedlearn_user_sync"));
  };

  const handleLogout = () => {
    localStorage.removeItem("guidedlearn_user");
    setUser(null);
    showToast("Logged out successfully.", "info");
  };

  if (loading) {
    return <div className="text-center py-20 text-on-surface-variant font-mono text-sm">Loading application...</div>;
  }

  return (
    <Router>
      <ThemeSwitcher />
      <Routes>
        <Route 
          path="/" 
          element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />} 
        />
        <Route 
          path="/login" 
          element={user ? <Navigate to="/dashboard" replace /> : <LoginPage onLoginSuccess={handleLoginSuccess} showToast={showToast} />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage showToast={showToast} />} 
        />
        <Route 
          path="/dashboard" 
          element={user ? <Dashboard user={user} onLogout={handleLogout} showToast={showToast} onUserUpdate={handleUserUpdate} /> : <Navigate to="/login" replace />} 
        />
        <Route 
          path="/roadmap/:roadmapId" 
          element={user ? <RoadmapView user={user} showToast={showToast} /> : <Navigate to="/login" replace />} 
        />
        <Route 
          path="/roadmap/:roadmapId/test/:nodeId" 
          element={user ? <QuizView user={user} showToast={showToast} /> : <Navigate to="/login" replace />} 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Contextual Multi-Position Notification Alert System */}
      {toast && (
        <div className={`fixed z-50 pointer-events-auto transition-all duration-300 ${
          toast.position === "top-center" ? "top-6 left-1/2 -translate-x-1/2 max-w-md w-[92%]" :
          toast.position === "top-right" ? "top-6 right-6 max-w-sm w-full" :
          toast.position === "bottom-right" ? "bottom-6 right-6 max-w-sm w-full" :
          "top-6 left-1/2 -translate-x-1/2 max-w-md w-[92%]"
        }`}>
          <div className={`p-4 rounded-xl shadow-2xl border flex items-start justify-between gap-3 text-sm ${
            toast.type === "error"
              ? "bg-surface-container-high border-error text-error shadow-error/10"
              : toast.type === "warning"
              ? "bg-surface-container border-tertiary text-tertiary"
              : toast.type === "success"
              ? "bg-surface-container border-primary/50 text-on-surface"
              : "bg-surface-container border-outline-variant text-on-surface"
          }`}>
            <div className="flex items-start gap-3">
              <span className={`material-symbols-outlined shrink-0 text-xl font-bold mt-0.5 ${
                toast.type === "error" ? "text-error" :
                toast.type === "warning" ? "text-tertiary" :
                toast.type === "success" ? "text-primary" : "text-secondary"
              }`}>
                {toast.type === "error" ? "error" :
                 toast.type === "warning" ? "warning" :
                 toast.type === "success" ? "check_circle" : "info"}
              </span>
              <div className="space-y-0.5">
                {toast.type === "error" && (
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-error">System Alert / Error</p>
                )}
                <p className="font-medium leading-relaxed text-on-surface">{toast.message}</p>
              </div>
            </div>
            <button 
              onClick={() => setToast(null)} 
              className="text-on-surface-variant hover:text-on-surface transition-colors shrink-0 p-1"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>
      )}
    </Router>
  );
}

export default App;
