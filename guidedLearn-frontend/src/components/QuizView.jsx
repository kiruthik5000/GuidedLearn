import React, { useState, useEffect } from "react";
import api from "../config/api";
import { useParams } from "react-router-dom";
import QuizPanel from "./QuizPanel";
import SqlTestPanel from "./SqlTestPanel";

export default function QuizView({ user, showToast }) {
  const { roadmapId, nodeId } = useParams();
  const [node, setNode] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [testStarted, setTestStarted] = useState(false);
  const [testPassed, setTestPassed] = useState(false);

  useEffect(() => {
    fetchNodeAndRoadmap();
  }, [roadmapId, nodeId]);

  const fetchNodeAndRoadmap = async () => {
    setLoading(true);
    try {
      const roadmapRes = await api.get(`/api/roadmaps/${roadmapId}`);
      setRoadmap(roadmapRes.data);

      const nodesRes = await api.get(`/api/nodes?roadmapId=${roadmapId}`);
      const foundNode = nodesRes.data.find(n => n.id === nodeId);
      if (foundNode) {
        setNode(foundNode);
      } else {
        showToast("Topic node not found.", "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to load test details.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handlePass = () => {
    setTestPassed(true);
    // Broadcast progress update to the parent window
    try {
      const channel = new BroadcastChannel("guidedlearn_progress");
      channel.postMessage("refresh");
      channel.close();
    } catch (e) {
      console.warn("BroadcastChannel not supported or failed:", e);
    }
    // Fallback: storage event
    try {
      localStorage.setItem("guidedlearn_progress_refresh", Date.now().toString());
    } catch (e) {
      console.warn("localStorage sync failed:", e);
    }
  };

  const handleClose = () => {
    window.close();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
        <p className="text-sm text-on-surface-variant mt-4">Loading test environment...</p>
      </div>
    );
  }

  if (!node) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="glass-panel max-w-md w-full rounded-2xl p-6 text-center space-y-4">
          <span className="material-symbols-outlined text-error text-5xl">error</span>
          <h2 className="text-xl font-bold text-on-surface">Test Not Found</h2>
          <p className="text-sm text-on-surface-variant">We couldn't load the quiz for this topic.</p>
          <button onClick={handleClose} className="w-full py-2.5 bg-surface-variant text-on-surface rounded-lg hover:bg-surface-variant/80 transition-all font-semibold">
            Close Tab
          </button>
        </div>
      </div>
    );
  }

  // Active quiz screen — FULL SCREEN layout
  if (testStarted && !testPassed) {
    return (
      <div className="h-screen w-screen bg-background flex flex-col overflow-hidden grid-bg text-on-background">
        {/* Full-width header */}
        <header className="h-14 border-b border-outline-variant bg-surface-container/60 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-2 text-sm text-on-surface-variant">
            <span className="text-primary font-bold">{roadmap?.title}</span>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-on-surface font-medium">{node.title}</span>
          </div>
          <div className="text-xs text-on-surface-variant">
            Passing Score: <span className="text-secondary font-bold">{node.passingScore || 70}%</span>
          </div>
        </header>

        {/* Full-screen quiz content */}
        <div className="flex-1 overflow-hidden p-6">
          {node.contentType === "SQL_TEST" ? (
            <SqlTestPanel
              nodeId={node._id}
              nodeCustomId={node.id}
              passingScore={node.passingScore || 70}
              user={user}
              showToast={showToast}
              onPass={handlePass}
            />
          ) : (
            <QuizPanel
              nodeId={node._id}
              nodeCustomId={node.id}
              passingScore={node.passingScore || 70}
              user={user}
              showToast={showToast}
              onPass={handlePass}
            />
          )}
        </div>
      </div>
    );
  }

  // Centered card layout for intro screen & completion screen
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 grid-bg">
      <div className="max-w-xl w-full glass-panel rounded-2xl p-6 md:p-8 shadow-2xl space-y-6 border border-white/5 animate-scale-up">
        {/* Header info */}
        <div className="border-b border-outline-variant pb-4 text-center">
          <p className="text-xs font-bold text-primary tracking-wider uppercase mb-1">{roadmap?.title || "GuidedLearn Pathway"}</p>
          <h1 className="text-xl md:text-2xl font-bold text-on-surface leading-tight">{node.title}</h1>
        </div>

        {!testStarted ? (
          /* Introduction Screen */
          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-on-surface">Test Overview & Rules</h2>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                You are about to start the quiz for <span className="text-on-surface font-semibold">"{node.title}"</span>.
                Passing this test will mark this topic as completed and unlock subsequent items along your roadmap pathway.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-surface-container/60 p-4 rounded-xl border border-outline-variant/30">
              <div className="text-center">
                <span className="block text-xs text-on-surface-variant">Passing Score</span>
                <span className="text-lg font-bold text-secondary">{node.passingScore || 70}%</span>
              </div>
              <div className="text-center">
                <span className="block text-xs text-on-surface-variant">Test Format</span>
                <span className="text-lg font-bold text-primary">
                  {node.contentType === "SQL_TEST" ? "SQL Query Evaluation" : "Interactive MCQ"}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-3 border border-outline-variant bg-surface-container text-on-surface text-sm font-semibold rounded-lg hover:bg-surface-variant transition-all active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={() => setTestStarted(true)}
                className="flex-1 py-3 bg-primary text-on-primary text-sm font-semibold rounded-lg hover:bg-primary/95 transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                Start Test
              </button>
            </div>
          </div>
        ) : (
          /* Success/Completion Screen (if testPassed) */
          <div className="text-center space-y-6 animate-fade-in">
            <div className="w-20 h-20 mx-auto rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-5xl">verified</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-secondary">Test Passed!</h2>
              <p className="text-sm text-on-surface-variant">
                Great job! You have successfully mastered this topic. Your progress is synced, and the next roadmap nodes are unlocked.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="w-full py-3 bg-secondary text-on-secondary font-semibold rounded-lg hover:bg-secondary/90 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
              Close Test Tab
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
