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
    <div className="fixed bottom-6 left-6 z-50 animate-fade-in-up">
      <button
        onClick={toggleTheme}
        className="w-12 h-12 rounded-full glass-panel shadow-lg flex items-center justify-center text-primary hover:text-primary-fixed hover:scale-105 active:scale-95 transition-all duration-300 border border-primary/20 hover:border-primary/50 relative group"
        title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        <span className="material-symbols-outlined text-xl transition-transform duration-300">
          {theme === "dark" ? "light_mode" : "dark_mode"}
        </span>
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-secondary rounded-full pulse-ring" />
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

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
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
    return <div className="text-center py-20 text-on-surface-variant">Loading application...</div>;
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

      {/* Global Toast Notification System */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in-up">
          <div className={`glass-panel flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl border-l-4 ${
            toast.type === "success" ? "border-l-secondary text-secondary" :
            toast.type === "error" ? "border-l-error text-error" : "border-l-primary text-primary"
          }`}>
            <span className="material-symbols-outlined font-bold">
              {toast.type === "success" ? "check_circle" :
               toast.type === "error" ? "error" : "info"}
            </span>
            <span className="text-sm font-semibold text-on-surface">{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 text-on-surface-variant hover:text-on-surface transition-colors">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>
      )}
    </Router>
  );
}

export default App;
