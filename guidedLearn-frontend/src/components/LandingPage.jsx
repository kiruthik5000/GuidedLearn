import React from "react";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col justify-between relative overflow-hidden">
      {/* Background Grid Lines */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      {/* Header Bar */}
      <header className="px-6 lg:px-12 py-4 flex items-center justify-between border-b border-outline-variant/40 backdrop-blur-xl sticky top-0 z-50 bg-background/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary font-mono font-bold text-base">
            GL
          </div>
          <span className="text-lg font-bold tracking-tight text-on-surface">GuidedLearn</span>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate("/login")}
            className="px-4 py-2 text-sm text-on-surface-variant hover:text-on-surface font-medium transition-colors"
          >
            Sign In
          </button>
          <button 
            onClick={() => navigate("/register")}
            className="px-4 py-2 bg-primary text-on-primary rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all duration-200 active:scale-[0.98] shadow-md shadow-primary/20"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section: Asymmetric 50/50 Layout */}
      <main className="flex-1 max-w-7xl mx-auto px-6 lg:px-12 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Column: Hero Typography */}
        <div className="lg:col-span-7 space-y-8">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-mono text-primary">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
            ENGINEERED LEARNING PATHWAYS
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-on-surface tracking-tight leading-[1.1]">
            Stop wandering. <br />
            <span className="text-primary underline decoration-primary/40 underline-offset-8">Execute structured paths.</span>
          </h1>

          <p className="text-base sm:text-lg text-on-surface-variant max-w-xl leading-relaxed">
            GuidedLearn connects topic dependencies into visual winding roadmaps. Mark completed modules, verify skills with interactive evaluations, and stay locked into your streak.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button 
              onClick={() => navigate("/register")}
              className="px-6 py-3.5 bg-primary text-on-primary text-sm font-semibold rounded-xl shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all duration-200 active:scale-[0.98] flex items-center gap-2"
            >
              Start Your Roadmap
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
            <button 
              onClick={() => navigate("/login")}
              className="px-6 py-3.5 border border-outline-variant/80 bg-surface-container/50 text-on-surface text-sm font-semibold rounded-xl hover:bg-surface-variant transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">login</span>
              Log In
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="pt-8 border-t border-outline-variant/40 grid grid-cols-3 gap-6 max-w-lg font-mono">
            <div>
              <div className="text-2xl font-bold text-on-surface">100%</div>
              <div className="text-xs text-on-surface-variant">Visual Pathways</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">0%</div>
              <div className="text-xs text-on-surface-variant">Tutorial Confusion</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-secondary">Real-Time</div>
              <div className="text-xs text-on-surface-variant">Progress Sync</div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Path Canvas Preview */}
        <div className="lg:col-span-5 relative">
          <div className="glass-panel rounded-2xl p-6 shadow-2xl border border-outline-variant/60 relative overflow-hidden space-y-6">
            <div className="flex items-center justify-between border-b border-outline-variant/40 pb-4">
              <div className="flex items-center gap-2 font-mono text-xs text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                frontend-engineering.path
              </div>
              <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[11px] font-mono">ACTIVE NODE</span>
            </div>

            {/* Path Mock SVG Canvas */}
            <div className="relative h-64 bg-surface-container-lowest rounded-xl border border-outline-variant/40 p-4 flex flex-col justify-between overflow-hidden">
              <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 60 40 C 180 40, 180 120, 300 120 C 180 120, 180 200, 60 200" fill="none" stroke="var(--primary)" strokeWidth="3" strokeDasharray="6 6" className="animate-pulse" />
              </svg>

              <div className="flex justify-start relative z-10">
                <div className="px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-mono font-semibold shadow-lg flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  HTML5 & Semantic Web
                </div>
              </div>

              <div className="flex justify-end relative z-10">
                <div className="px-3.5 py-2 rounded-xl bg-surface-container border border-primary text-primary text-xs font-mono font-semibold shadow-lg flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                  CSS Architecture & Grid
                </div>
              </div>

              <div className="flex justify-start relative z-10">
                <div className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant text-on-surface-variant text-xs font-mono font-semibold shadow-lg flex items-center gap-2 opacity-60">
                  <span className="material-symbols-outlined text-[16px]">lock</span>
                  JavaScript Core Engine
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono text-on-surface-variant">
              <span>PATH PROGRESS: 33%</span>
              <span className="text-primary font-semibold">1 OF 3 NODES DONE</span>
            </div>
          </div>
        </div>

      </main>

      {/* Feature Capabilities Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 border-t border-outline-variant/30 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <h2 className="text-xs font-mono uppercase tracking-widest text-primary">Key Capabilities</h2>
          <p className="text-2xl font-bold text-on-surface">Designed for systematic learning retention.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-6 rounded-2xl border border-outline-variant/50 space-y-3 hover:border-primary/40 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-2xl">alt_route</span>
            </div>
            <h3 className="text-lg font-bold text-on-surface">Serpentine Node Maps</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Visual winding curves connect core modules and optional branch topics, eliminating confusion about what to study next.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-outline-variant/50 space-y-3 hover:border-secondary/40 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-secondary/10 border border-secondary/20 flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-2xl">analytics</span>
            </div>
            <h3 className="text-lg font-bold text-on-surface">Completion Analytics</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Track overall progress percentages, mark topic statuses in real-time, and preserve your learning momentum.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-outline-variant/50 space-y-3 hover:border-tertiary/40 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-tertiary/10 border border-tertiary/20 flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined text-2xl">quiz</span>
            </div>
            <h3 className="text-lg font-bold text-on-surface">Interactive Evaluations</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Test your mastery with integrated topic quizzes and SQL execution environments before unlocking downstream topics.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 text-center border-t border-outline-variant/30 text-xs font-mono text-on-surface-variant relative">
        &copy; 2026 GuidedLearn Platform &middot; Precision Engineering Education
      </footer>
    </div>
  );
}

