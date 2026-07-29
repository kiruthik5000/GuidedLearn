import React from "react";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col justify-between relative overflow-hidden">
      {/* Dynamic Background Glow Orbs */}
      <div className="glow-orb w-[500px] h-[500px] bg-primary/10 top-[-250px] left-[-200px] animate-float-1" />
      <div className="glow-orb w-[600px] h-[600px] bg-secondary/5 bottom-[-300px] right-[-200px] animate-float-2" />
      <div className="glow-orb w-[400px] h-[400px] bg-tertiary/5 top-[30%] right-[10%] animate-float-1" />

      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-outline-variant/30 backdrop-blur-md sticky top-0 z-50 bg-background/80 relative">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-[32px] text-primary animate-float" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
          <span className="text-xl font-bold text-primary tracking-tight">GuidedLearn</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate("/login")}
            className="px-4 py-2 text-body-sm text-on-surface-variant hover:text-on-surface transition-colors font-medium"
          >
            Log In
          </button>
          <button 
            onClick={() => navigate("/register")}
            className="px-4 py-2 bg-primary-container text-on-primary-container rounded-lg text-body-sm font-semibold hover:bg-inverse-primary transition-all duration-200 active:scale-[0.97]"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center p-6 max-w-4xl mx-auto my-12 space-y-8 relative z-10">
        <div className="space-y-4">
          <span className="px-3 py-1 bg-primary/10 border border-primary/20 text-primary font-semibold text-xs tracking-wider rounded-full uppercase">
            Smarter Learning Paths
          </span>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-on-background leading-tight">
            Master Skills with <span className="text-primary">Structured Roadmaps</span>
          </h1>
          <p className="text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            Stop wandering through disjointed tutorials. GuidedLearn maps out interactive pathways and tracks your progress directly as you study.
          </p>
        </div>

        <div className="flex items-center gap-4 justify-center">
          <button 
            onClick={() => navigate("/register")}
            className="px-6 py-3 bg-primary-container text-on-primary-container text-base font-semibold rounded-xl shadow-lg hover:bg-inverse-primary hover:scale-[1.02] transition-all duration-200 active:scale-[0.98]"
          >
            Create Your Account
          </button>
          <button 
            onClick={() => navigate("/login")}
            className="px-6 py-3 border border-outline-variant bg-surface-container/30 text-on-surface text-base font-semibold rounded-xl hover:bg-surface-variant/50 transition-colors"
          >
            Continue Journey
          </button>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16 w-full text-left">
          <div className="premium-card p-6 rounded-2xl space-y-4">
            <span className="material-symbols-outlined text-primary text-3xl">map</span>
            <h3 className="text-lg font-semibold text-on-surface">Structured Paths</h3>
            <p className="text-sm text-on-surface-variant">Step-by-step interactive paths designed to keep you aligned with industry demands.</p>
          </div>
          <div className="premium-card p-6 rounded-2xl space-y-4">
            <span className="material-symbols-outlined text-secondary text-3xl">task_alt</span>
            <h3 className="text-lg font-semibold text-on-surface">Progress Tracking</h3>
            <p className="text-sm text-on-surface-variant">Mark tasks as complete, visually monitor metrics, and build your consistency streak.</p>
          </div>
          <div className="premium-card p-6 rounded-2xl space-y-4">
            <span className="material-symbols-outlined text-tertiary text-3xl">menu_book</span>
            <h3 className="text-lg font-semibold text-on-surface">Curated Resources</h3>
            <p className="text-sm text-on-surface-variant">Handpicked high-quality tutorials, videos, and exercises for each learning node.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 px-6 text-center border-t border-outline-variant/30 text-xs text-on-surface-variant relative">
        &copy; 2026 GuidedLearn. Beautifully crafted learning journeys.
      </footer>
    </div>
  );
}
