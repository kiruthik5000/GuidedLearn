import React, { useState, useEffect, useMemo } from "react";
import api from "../config/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard({ user, onLogout, showToast, onUserUpdate }) {
  const [roadmaps, setRoadmaps] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [userProgress, setUserProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal Popup states
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showSeedModal, setShowSeedModal] = useState(false);
  const [roadmapToUnenroll, setRoadmapToUnenroll] = useState(null);

  const navigate = useNavigate();

  // Escape key handler for modal cleanup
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

  const handleEnrollRoadmap = async (r) => {
    setLoading(true);
    try {
      const res = await api.post("/api/auth/enroll", {
        userId: user._id,
        roadmapId: r.id
      });
      onUserUpdate({ ...user, enrolledRoadmaps: res.data.enrolledRoadmaps });
      showToast(`Enrolled in "${r.title}" successfully!`, "success");
      await fetchRoadmaps();
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to enroll in roadmap.", "error");
    } flex: {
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
      showToast(`Unenrolled from "${roadmapToUnenroll.title}" successfully!`, "info");
      setRoadmapToUnenroll(null);
      await fetchRoadmaps();
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to unenroll.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmaps();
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

      showToast("Web Development Career Roadmap generated with quiz content and enrolled successfully!", "success");
      await fetchRoadmaps();
    } catch (err) {
      setError("Failed to seed data: " + (err.response?.data?.message || err.message));
      showToast("Seeding failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Pre-calculate completed topics count with useMemo
  const completedTopicsCount = useMemo(() => {
    return userProgress.filter(p => p.status === "DONE").length;
  }, [userProgress]);

  // Pre-calculate roadmap progress percentages map with useMemo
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

  // Deterministic daily activity values (avoids Math.random() re-render flicker)
  const activityData = useMemo(() => {
    const colorMap = [
      "bg-surface-variant",
      "bg-secondary/20",
      "bg-secondary/50",
      "bg-secondary/80",
      "bg-secondary"
    ];
    return Array.from({ length: 42 }).map((_, i) => {
      const hash = (i * 37 + 13) % colorMap.length;
      return colorMap[hash];
    });
  }, []);

  const enrolledRoadmapsList = useMemo(() => {
    return roadmaps.filter(r => user.enrolledRoadmaps?.includes(r.id));
  }, [roadmaps, user.enrolledRoadmaps]);

  const discoverableRoadmapsList = useMemo(() => {
    return roadmaps.filter(r => !user.enrolledRoadmaps?.includes(r.id));
  }, [roadmaps, user.enrolledRoadmaps]);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-on-background relative">
      {/* Sidebar Nav */}
      <aside className="hidden md:flex flex-col h-screen w-64 bg-surface-container-low border-r border-outline-variant shrink-0">
        <div className="flex flex-col h-full p-4 space-y-2">
          <div className="flex items-center space-x-3 mb-8 px-2 mt-4">
            <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>menu_book</span>
            </div>
            <div>
              <h1 className="font-bold text-primary leading-tight text-lg">GuidedLearn</h1>
              <p className="text-xs text-on-surface-variant">Premium Learning</p>
            </div>
          </div>
          <nav className="flex-1 space-y-1">
            <button className="w-full flex items-center space-x-3 px-3 py-2.5 bg-primary-container text-on-primary-container rounded-lg font-semibold text-sm text-left">
              <span className="material-symbols-outlined">dashboard</span>
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => {
                const el = document.getElementById("roadmaps-section");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full flex items-center space-x-3 px-3 py-2.5 text-on-surface-variant hover:bg-surface-variant hover:text-on-surface rounded-lg text-sm text-left transition-colors"
            >
              <span className="material-symbols-outlined">map</span>
              <span>Roadmaps</span>
            </button>
          </nav>
          <div className="mt-auto pt-4 border-t border-outline-variant/50">
            <button onClick={() => setShowLogoutModal(true)} className="w-full flex items-center space-x-3 px-3 py-2.5 text-on-surface-variant hover:bg-surface-variant hover:text-on-surface rounded-lg text-sm text-left transition-colors">
              <span className="material-symbols-outlined">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 w-full h-full overflow-y-auto flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-md border-b border-outline-variant px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-on-surface">Welcome back, {user.username}</h2>
          <button onClick={() => setShowLogoutModal(true)} className="md:hidden p-2 text-on-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined">logout</span>
          </button>
        </header>

        {/* Content body */}
        <div className="p-6 max-w-7xl mx-auto w-full space-y-8">
          {/* Stats Row */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex items-start space-x-4">
              <div className="p-3 bg-surface-variant rounded-lg text-primary">
                <span className="material-symbols-outlined">map</span>
              </div>
              <div>
                <p className="text-xs text-on-surface-variant mb-1">Total Roadmaps</p>
                <h3 className="text-2xl font-bold text-on-surface">{loading ? "..." : roadmaps.length}</h3>
              </div>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex items-start space-x-4">
              <div className="p-3 bg-surface-variant rounded-lg text-secondary">
                <span className="material-symbols-outlined">task_alt</span>
              </div>
              <div>
                <p className="text-xs text-on-surface-variant mb-1">Completed Topics</p>
                <h3 className="text-2xl font-bold text-on-surface">
                  {loading ? "..." : completedTopicsCount}
                </h3>
              </div>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex items-start space-x-4">
              <div className="p-3 bg-surface-variant rounded-lg text-tertiary">
                <span className="material-symbols-outlined">local_fire_department</span>
              </div>
              <div>
                <p className="text-xs text-on-surface-variant mb-1">Current Streak</p>
                <h3 className="text-2xl font-bold text-on-surface">12 Days</h3>
              </div>
            </div>
          </section>

          {/* Continue Learning Section */}
          <section id="roadmaps-section" className="space-y-8">
            {/* Section 1: Enrolled Roadmaps */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-on-surface">Your Enrolled Roadmaps</h3>
                {roadmaps.length === 0 && !loading && (
                  <button
                    onClick={() => setShowSeedModal(true)}
                    className="px-4 py-2 bg-secondary text-on-secondary text-sm font-semibold rounded-lg hover:bg-secondary/90 transition-colors animate-pulse"
                  >
                    Generate Sample Roadmap
                  </button>
                )}
              </div>

              {loading ? (
                /* Skeleton Loader Cards */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[1, 2].map((i) => (
                    <div key={i} className="bg-surface-container border border-outline-variant rounded-xl p-6 animate-pulse space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="w-12 h-12 bg-surface-variant rounded-lg" />
                        <div className="w-16 h-6 bg-surface-variant rounded-md" />
                      </div>
                      <div className="h-6 bg-surface-variant rounded w-3/4" />
                      <div className="h-4 bg-surface-variant rounded w-full" />
                      <div className="h-2 bg-surface-variant rounded-full mt-4" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-10 text-error">{error}</div>
              ) : roadmaps.length === 0 ? (
                <div className="text-center py-12 bg-surface-container border border-dashed border-outline-variant rounded-xl space-y-4">
                  <p className="text-on-surface-variant">No roadmaps created yet.</p>
                  <button
                    onClick={() => setShowSeedModal(true)}
                    className="px-5 py-2.5 bg-primary-container text-on-primary-container font-semibold rounded-lg hover:bg-inverse-primary transition-all"
                  >
                    Seed Interactive Developer Roadmap
                  </button>
                </div>
              ) : enrolledRoadmapsList.length === 0 ? (
                <div className="text-center py-10 bg-surface-container/50 border border-dashed border-outline-variant rounded-xl text-on-surface-variant text-sm">
                  You are not enrolled in any roadmaps yet. Browse below to discover and enroll!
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
                        className="bg-surface-container border border-outline-variant rounded-xl p-6 hover:border-primary transition-all duration-300 hover:scale-[1.01] cursor-pointer group flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-surface-variant rounded-lg flex items-center justify-center">
                              <span className="material-symbols-outlined text-on-surface">code</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-semibold px-2.5 py-1 bg-surface-variant text-on-surface-variant rounded-md">
                                {r.category || "OTHER"}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRoadmapToUnenroll(r);
                                }}
                                className="p-1 text-on-surface-variant hover:text-error hover:bg-error-container/25 rounded transition-all duration-200"
                                title="Remove from connections"
                              >
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                              </button>
                            </div>
                          </div>
                          <h4 className="text-xl font-bold text-on-surface mb-2 group-hover:text-primary transition-colors">
                            {r.title}
                          </h4>
                          <p className="text-sm text-on-surface-variant mb-6 line-clamp-2">
                            {r.description}
                          </p>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-2">
                            <span className="text-on-surface">Progress Status</span>
                            <span className="text-primary font-semibold">
                              {percentage === 100 ? "Completed" : percentage > 0 ? "In Progress" : "Not Started"}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-surface-variant rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
                          </div>
                          <div className="flex justify-between items-center mt-2 text-[10px] text-on-surface-variant">
                            <span>{completedCount} of {roadmapNodes.length} modules</span>
                            <span>{percentage}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section 2: Discoverable Roadmaps */}
            {discoverableRoadmapsList.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-outline-variant/30">
                <h3 className="text-lg font-bold text-on-surface">Discover Pathways</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {discoverableRoadmapsList.map((r) => (
                    <div
                      key={r._id}
                      className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 bg-surface-variant rounded-lg flex items-center justify-center">
                            <span className="material-symbols-outlined text-on-surface">explore</span>
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 bg-surface-variant text-on-surface-variant rounded-md">
                            {r.category || "OTHER"}
                          </span>
                        </div>
                        <h4 className="text-xl font-bold text-on-surface mb-2">
                          {r.title}
                        </h4>
                        <p className="text-sm text-on-surface-variant mb-6 line-clamp-2">
                          {r.description}
                        </p>
                      </div>
                      <button
                        onClick={() => handleEnrollRoadmap(r)}
                        className="w-full py-2.5 bg-primary text-on-primary font-semibold rounded-lg hover:bg-primary/95 transition-all text-sm flex items-center justify-center gap-2"
                      >
                        <span className="material-symbols-outlined text-[18px]">add_circle</span>
                        <span>Enroll Pathway</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Activity Heatmap & Info */}
          <section className="bg-surface-container border border-outline-variant rounded-xl p-6">
            <h3 className="text-sm font-semibold text-on-surface mb-4">Daily Learning Activity</h3>
            <div className="flex flex-wrap gap-1 items-center justify-center">
              {activityData.map((activeColor, i) => (
                <div
                  key={i}
                  className={`w-3.5 h-3.5 rounded-sm ${activeColor} cursor-pointer transition-all hover:ring-1 hover:ring-outline`}
                  title={`Day ${i + 1} activity`}
                />
              ))}
            </div>
            <div className="flex justify-between items-center mt-4 text-xs text-on-surface-variant">
              <span>Less Activity</span>
              <span>More Activity</span>
            </div>
          </section>
        </div>
      </main>

      {/* POPUP MODAL 1: Confirm Logout */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="glass-panel w-full max-w-sm rounded-2xl p-6 shadow-2xl space-y-6 relative border border-white/5 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-error-container/20 text-error flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">logout</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface">Confirm Logout</h3>
              <p className="text-sm text-on-surface-variant">Are you sure you want to end your learning session?</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 border border-outline-variant bg-surface-container text-on-surface text-sm font-semibold rounded-lg hover:bg-surface-variant transition-all active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowLogoutModal(false);
                  onLogout();
                }}
                className="flex-1 py-2.5 bg-error text-on-error text-sm font-semibold rounded-lg hover:bg-error/90 transition-all active:scale-[0.98]"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 2: Seed Confirmation */}
      {showSeedModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowSeedModal(false)}
        >
          <div
            className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-6 relative border border-white/5 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary-container/20 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">database</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface">Seed Learning Roadmap</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                This will clear all values in the database and create a full Web Development Career Roadmap (containing content, practice quizzes, and a 20-question final assessment). Would you like to proceed?
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSeedModal(false)}
                className="flex-1 py-2.5 border border-outline-variant bg-surface-container text-on-surface text-sm font-semibold rounded-lg hover:bg-surface-variant transition-all"
              >
                No, cancel
              </button>
              <button
                onClick={handleSeedData}
                className="flex-1 py-2.5 bg-primary text-on-primary text-sm font-semibold rounded-lg hover:bg-primary-container transition-all"
              >
                Yes, Seed Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP MODAL 3: Unenroll Confirmation */}
      {roadmapToUnenroll && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setRoadmapToUnenroll(null)}
        >
          <div
            className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-6 relative border border-white/5 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-error-container/20 text-error flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">heart_broken</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface">Unenroll Pathway</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Are you sure you want to remove <span className="text-error font-semibold">"{roadmapToUnenroll.title}"</span> from your dashboard? This will not delete the roadmap globally, but your progress connections on this pathway will be hidden.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setRoadmapToUnenroll(null)}
                className="flex-1 py-2.5 border border-outline-variant bg-surface-container text-on-surface text-sm font-semibold rounded-lg hover:bg-surface-variant transition-all"
              >
                No, cancel
              </button>
              <button
                onClick={handleUnenrollRoadmap}
                className="flex-1 py-2.5 bg-error text-on-error text-sm font-semibold rounded-lg hover:bg-error/95 transition-all"
              >
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
