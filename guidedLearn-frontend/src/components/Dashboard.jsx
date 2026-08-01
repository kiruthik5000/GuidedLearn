import React, { useState, useEffect, useMemo } from "react";
import api from "../config/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard({ user, onLogout, showToast, onUserUpdate }) {
  const [roadmaps, setRoadmaps] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [userProgress, setUserProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  
  // Modal Popup states
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showSeedModal, setShowSeedModal] = useState(false);
  const [roadmapToUnenroll, setRoadmapToUnenroll] = useState(null);

  const navigate = useNavigate();

  // Keyboard accessibility
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowLogoutModal(false);
        setShowSeedModal(false);
        setRoadmapToUnenroll(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const fetchRoadmaps = async () => {
    try {
      const roadmapRes = await api.get("/api/roadmaps");
      setRoadmaps(roadmapRes.data);

      const nodesRes = await api.get("/api/nodes");
      setNodes(nodesRes.data);

      const progressRes = await api.get(`/api/progress/user/${user._id}`);
      setUserProgress(progressRes.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmaps();
  }, []);

  const handleEnrollRoadmap = async (r) => {
    setLoading(true);
    try {
      const res = await api.post("/api/auth/enroll", {
        userId: user._id,
        roadmapId: r.id
      });
      onUserUpdate({ ...user, enrolledRoadmaps: res.data.enrolledRoadmaps });
      showToast(`Enrolled in "${r.title}"!`, "success");
      await fetchRoadmaps();
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to enroll in roadmap.", "error");
      setLoading(false);
    }
  };

  const handleUnenrollRoadmap = async () => {
    if (!roadmapToUnenroll) return;
    setLoading(true);
    try {
      const res = await api.post("/api/auth/unenroll", {
        userId: user._id,
        roadmapId: roadmapToUnenroll.id
      });
      onUserUpdate({ ...user, enrolledRoadmaps: res.data.enrolledRoadmaps });
      showToast(`Unenrolled from "${roadmapToUnenroll.title}".`, "info");
      setRoadmapToUnenroll(null);
      await fetchRoadmaps();
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to unenroll.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    setShowSeedModal(false);
    setLoading(true);
    try {
      const response = await api.post("/api/roadmaps/clear-and-seed", {
        user: {
          username: user.username,
          email: user.email,
          password: user.password
        }
      });

      const { user: updatedUser } = response.data;
      if (updatedUser) {
        onUserUpdate(updatedUser);
      }

      showToast("Web Development Career Roadmap generated and enrolled!", "success");
      await fetchRoadmaps();
    } catch (err) {
      setError("Failed to seed data: " + (err.response?.data?.message || err.message));
      showToast("Seeding failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const completedTopicsCount = useMemo(() => {
    return userProgress.filter(p => p.status === "DONE").length;
  }, [userProgress]);

  const roadmapStats = useMemo(() => {
    const stats = {};
    roadmaps.forEach(r => {
      const roadmapNodes = nodes.filter(n => n.roadmapId === r.id);
      const completedCount = roadmapNodes.filter(n => {
        const progress = userProgress.find(p => p.nodeId === n._id);
        return progress && progress.status === "DONE";
      }).length;
      const percentage = roadmapNodes.length > 0 ? Math.round((completedCount / roadmapNodes.length) * 100) : 0;
      stats[r.id] = { roadmapNodes, completedCount, percentage };
    });
    return stats;
  }, [roadmaps, nodes, userProgress]);

  const enrolledRoadmapsList = useMemo(() => {
    return roadmaps.filter(r => {
      const isEnrolled = user.enrolledRoadmaps?.includes(r.id);
      const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            r.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === "ALL" || r.category === selectedCategory;
      return isEnrolled && matchesSearch && matchesCat;
    });
  }, [roadmaps, user.enrolledRoadmaps, searchQuery, selectedCategory]);

  const discoverableRoadmapsList = useMemo(() => {
    return roadmaps.filter(r => {
      const isEnrolled = user.enrolledRoadmaps?.includes(r.id);
      const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            r.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === "ALL" || r.category === selectedCategory;
      return !isEnrolled && matchesSearch && matchesCat;
    });
  }, [roadmaps, user.enrolledRoadmaps, searchQuery, selectedCategory]);

  const categories = useMemo(() => {
    const set = new Set(roadmaps.map(r => r.category || "OTHER"));
    return ["ALL", ...Array.from(set)];
  }, [roadmaps]);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-on-background relative font-sans">
      {/* Sidebar Navigation */}
      <aside className="hidden md:flex flex-col h-screen w-64 bg-surface-container-low border-r border-outline-variant/60 shrink-0">
        <div className="flex flex-col h-full p-5 space-y-6">
          <div className="flex items-center space-x-3 mt-2 px-1">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center font-mono font-bold text-primary text-base">
              GL
            </div>
            <div>
              <h1 className="font-bold text-on-surface leading-tight text-base tracking-tight">GuidedLearn</h1>
              <p className="text-[11px] font-mono text-on-surface-variant">ENGINEERING SPA</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1.5 font-mono text-xs">
            <button className="w-full flex items-center space-x-3 px-3.5 py-2.5 bg-primary/10 border border-primary/30 text-primary rounded-xl font-semibold text-left">
              <span className="material-symbols-outlined text-[18px]">dashboard</span>
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => {
                const el = document.getElementById("roadmaps-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full flex items-center space-x-3 px-3.5 py-2.5 text-on-surface-variant hover:bg-surface-variant/60 hover:text-on-surface rounded-xl text-left transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">alt_route</span>
              <span>Roadmaps</span>
            </button>
            <button
              onClick={() => setShowSeedModal(true)}
              className="w-full flex items-center space-x-3 px-3.5 py-2.5 text-on-surface-variant hover:bg-surface-variant/60 hover:text-on-surface rounded-xl text-left transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">database</span>
              <span>Seed Pathways</span>
            </button>
          </nav>

          <div className="pt-4 border-t border-outline-variant/40 space-y-3">
            <div className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/40 flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-primary/20 text-primary font-mono font-bold text-xs flex items-center justify-center">
                {user.username ? user.username.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="overflow-hidden text-xs">
                <p className="font-semibold text-on-surface truncate">{user.username}</p>
                <p className="text-[10px] text-on-surface-variant truncate">{user.email}</p>
              </div>
            </div>
            <button 
              onClick={() => setShowLogoutModal(true)} 
              className="w-full flex items-center space-x-3 px-3.5 py-2.5 text-error/90 hover:bg-error-container/20 rounded-xl text-xs font-mono text-left transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 w-full h-full overflow-y-auto flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-background border-b border-outline-variant px-6 py-4 flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-xl font-bold text-on-surface tracking-tight">Overview</h2>
            <p className="text-xs text-on-surface-variant">Track your active learning pathways and modules.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowSeedModal(true)}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-surface-container border border-outline-variant rounded-xl text-xs font-mono text-on-surface hover:border-primary/50 transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">add</span>
              Seed Sample Path
            </button>
            <button onClick={() => setShowLogoutModal(true)} className="md:hidden p-2 text-on-surface-variant hover:text-on-surface">
              <span className="material-symbols-outlined">logout</span>
            </button>
          </div>
        </header>

        {/* Content Body */}
        <div className="p-6 max-w-7xl mx-auto w-full space-y-8">
          
          {/* Stats Overview Bar */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-surface-container border border-outline-variant rounded-2xl p-5 flex items-center gap-4">
              <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl text-primary shrink-0">
                <span className="material-symbols-outlined text-2xl">alt_route</span>
              </div>
              <div>
                <p className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">Roadmaps</p>
                <h3 className="text-2xl font-extrabold text-on-surface">{loading ? "..." : roadmaps.length}</h3>
              </div>
            </div>

            <div className="bg-surface-container border border-outline-variant rounded-2xl p-5 flex items-center gap-4">
              <div className="p-3 bg-secondary/10 border border-secondary/20 rounded-xl text-secondary shrink-0">
                <span className="material-symbols-outlined text-2xl">check_circle</span>
              </div>
              <div>
                <p className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">Completed</p>
                <h3 className="text-2xl font-extrabold text-on-surface">{loading ? "..." : completedTopicsCount}</h3>
              </div>
            </div>

            <div className="bg-surface-container border border-outline-variant rounded-2xl p-5 flex items-center gap-4">
              <div className="p-3 bg-tertiary/10 border border-tertiary/20 rounded-xl text-tertiary shrink-0">
                <span className="material-symbols-outlined text-2xl">local_fire_department</span>
              </div>
              <div>
                <p className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">Streak</p>
                <h3 className="text-2xl font-extrabold text-on-surface">12 Days</h3>
              </div>
            </div>

            <div className="bg-surface-container border border-outline-variant rounded-2xl p-5 flex items-center gap-4">
              <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl text-primary shrink-0">
                <span className="material-symbols-outlined text-2xl">award_star</span>
              </div>
              <div>
                <p className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">Enrolled</p>
                <h3 className="text-2xl font-extrabold text-on-surface">{loading ? "..." : (user.enrolledRoadmaps?.length || 0)}</h3>
              </div>
            </div>
          </section>

          {/* Search & Category Filter */}
          <section className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-outline-variant/30 pb-4">
            <div className="relative w-full sm:w-80">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">search</span>
              </span>
              <input
                type="text"
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-surface-container border border-outline-variant/70 text-on-surface text-xs font-mono placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
                placeholder="Search roadmaps..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-colors shrink-0 ${
                    selectedCategory === cat
                      ? "bg-primary text-on-primary font-semibold"
                      : "bg-surface-container border border-outline-variant/60 text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>

          {/* Roadmaps Display Section */}
          <section id="roadmaps-section" className="space-y-8">
            {/* Enrolled Roadmaps Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-on-surface tracking-tight">Your Active Enrolled Pathways</h3>
                {roadmaps.length === 0 && !loading && (
                  <button
                    onClick={() => setShowSeedModal(true)}
                    className="px-4 py-2 bg-primary text-on-primary text-xs font-mono font-semibold rounded-xl hover:bg-primary/90 transition-colors"
                  >
                    Seed Sample Path
                  </button>
                )}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2].map((i) => (
                    <div key={i} className="bg-surface-container border border-outline-variant rounded-2xl p-6 animate-pulse space-y-4">
                      <div className="h-6 bg-surface-container-high rounded-lg w-1/2" />
                      <div className="h-4 bg-surface-container-high rounded-lg w-3/4" />
                      <div className="h-2 bg-surface-container-high rounded-full mt-4" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="p-4 bg-error-container/30 border border-error/50 rounded-2xl text-error text-sm font-mono">
                  {error}
                </div>
              ) : enrolledRoadmapsList.length === 0 ? (
                <div className="p-8 text-center bg-surface-container border border-dashed border-outline-variant rounded-2xl text-on-surface-variant space-y-2">
                  <span className="material-symbols-outlined text-3xl text-on-surface-variant/50">map</span>
                  <p className="text-sm font-semibold text-on-surface">No enrolled roadmaps match your criteria.</p>
                  <p className="text-xs text-on-surface-variant">Browse available pathways below to enroll and start learning.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {enrolledRoadmapsList.map((r) => {
                    const stats = roadmapStats[r.id] || { roadmapNodes: [], completedCount: 0, percentage: 0 };
                    const { roadmapNodes, completedCount, percentage } = stats;

                    return (
                      <div
                        key={r._id}
                        onClick={() => navigate(`/roadmap/${r.id}`)}
                        className="bg-surface-container border border-outline-variant rounded-2xl p-6 hover:border-primary/50 transition-all duration-200 cursor-pointer group flex flex-col justify-between space-y-6 shadow-sm"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <span className="px-2.5 py-1 bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono font-semibold rounded-lg uppercase">
                              {r.category || "ENGINEERING"}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setRoadmapToUnenroll(r);
                              }}
                              className="p-1 text-on-surface-variant hover:text-error hover:bg-error-container/20 rounded-lg transition-colors"
                              title="Unenroll roadmap"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                          <h4 className="text-xl font-bold text-on-surface group-hover:text-primary transition-colors tracking-tight">
                            {r.title}
                          </h4>
                          <p className="text-sm text-on-surface-variant line-clamp-2 leading-relaxed">
                            {r.description}
                          </p>
                        </div>

                        <div className="space-y-2 border-t border-outline-variant/30 pt-4">
                          <div className="flex justify-between text-xs font-mono">
                            <span className="text-on-surface-variant">Progress</span>
                            <span className="text-primary font-semibold">{percentage}%</span>
                          </div>
                          <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${percentage}%` }} />
                          </div>
                          <div className="flex justify-between text-[11px] font-mono text-on-surface-variant pt-1">
                            <span>{completedCount} of {roadmapNodes.length} modules complete</span>
                            <span>{percentage === 100 ? "Done" : "Active"}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Discover Roadmaps Grid */}
            {discoverableRoadmapsList.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-outline-variant/30">
                <h3 className="text-lg font-bold text-on-surface tracking-tight">Discover New Pathways</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {discoverableRoadmapsList.map((r) => (
                    <div
                      key={r._id}
                      className="bg-surface-container border border-outline-variant rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-sm"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="px-2.5 py-1 bg-secondary/10 border border-secondary/20 text-secondary text-[10px] font-mono font-semibold rounded-lg uppercase">
                            {r.category || "ENGINEERING"}
                          </span>
                        </div>
                        <h4 className="text-xl font-bold text-on-surface tracking-tight">
                          {r.title}
                        </h4>
                        <p className="text-sm text-on-surface-variant line-clamp-2 leading-relaxed">
                          {r.description}
                        </p>
                      </div>
                      <button
                        onClick={() => handleEnrollRoadmap(r)}
                        className="w-full py-2.5 bg-primary text-on-primary text-xs font-mono font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                      >
                        <span className="material-symbols-outlined text-[16px]">add_circle</span>
                        <span>Enroll Pathway</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* MODAL 1: Confirm Logout */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="bg-surface-container w-full max-w-sm rounded-2xl p-6 shadow-2xl space-y-6 relative border border-outline-variant"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-error-container/30 border border-error/50 text-error flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">logout</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface">End Session?</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">Are you sure you want to log out of GuidedLearn?</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 border border-outline-variant bg-surface-container text-on-surface text-xs font-mono font-semibold rounded-xl hover:bg-surface-container-high transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowLogoutModal(false);
                  onLogout();
                }}
                className="flex-1 py-2.5 bg-error text-on-error text-xs font-mono font-semibold rounded-xl hover:bg-error/90 transition-colors"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Seed Confirmation */}
      {showSeedModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowSeedModal(false)}
        >
          <div
            className="bg-surface-container w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-6 relative border border-outline-variant"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 text-primary flex items-center justify-center font-mono font-bold text-xl">
                GL
              </div>
              <h3 className="text-lg font-bold text-on-surface">Seed Web Dev Career Pathway</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Generates a complete 7-node Frontend Engineering roadmap featuring interactive quizzes, SVG node connections, and resource links.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSeedModal(false)}
                className="flex-1 py-2.5 border border-outline-variant bg-surface-container text-on-surface text-xs font-mono font-semibold rounded-xl hover:bg-surface-container-high transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSeedData}
                className="flex-1 py-2.5 bg-primary text-on-primary text-xs font-mono font-semibold rounded-xl hover:bg-primary/90 transition-colors"
              >
                Generate Path
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Unenroll Confirmation */}
      {roadmapToUnenroll && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setRoadmapToUnenroll(null)}
        >
          <div
            className="bg-surface-container w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-6 relative border border-outline-variant"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-error-container/30 border border-error/50 text-error flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">remove_circle</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface">Unenroll Pathway</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Remove <span className="text-error font-semibold font-mono">"{roadmapToUnenroll.title}"</span> from your active workspace? Your progress history remains saved on the backend.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setRoadmapToUnenroll(null)}
                className="flex-1 py-2.5 border border-outline-variant bg-surface-container text-on-surface text-xs font-mono font-semibold rounded-xl hover:bg-surface-container-high transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUnenrollRoadmap}
                className="flex-1 py-2.5 bg-error text-on-error text-xs font-mono font-semibold rounded-xl hover:bg-error/90 transition-colors"
              >
                Unenroll
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

