import React, { useState, useEffect } from "react";
import api from "../config/api";
import { useParams, useNavigate } from "react-router-dom";
import QuizPanel from "./QuizPanel";
import SqlTestPanel from "./SqlTestPanel";

export default function QuizView({ user, showToast }) {
  const { roadmapId, nodeId } = useParams();
  const navigate = useNavigate();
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
    try {
      const channel = new BroadcastChannel("guidedlearn_progress");
      channel.postMessage("refresh");
      channel.close();
    } catch (e) {
      console.warn("BroadcastChannel not supported or failed:", e);
    }
    try {
      localStorage.setItem("guidedlearn_progress_refresh", Date.now().toString());
    } catch (e) {
      console.warn("localStorage sync failed:", e);
    }
  };

  const handleClose = () => {
    try {
      window.close();
    } catch (e) {}
    setTimeout(() => {
      navigate(`/roadmap/${roadmapId}`);
    }, 50);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center font-mono text-xs text-on-surface-variant gap-3">
        <span className="material-symbols-outlined animate-spin text-primary text-3xl">progress_activity</span>
        <p>Loading evaluation environment...</p>
      </div>
    );
  }

  if (!node) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="bg-surface-container max-w-md w-full rounded-2xl p-6 text-center space-y-4 border border-outline-variant shadow-lg">
          <span className="material-symbols-outlined text-error text-4xl">error</span>
          <h2 className="text-xl font-bold text-on-surface">Test Not Found</h2>
          <p className="text-sm text-on-surface-variant">We couldn't load the quiz for this topic.</p>
          <button onClick={handleClose} className="w-full py-2.5 bg-surface-container-high border border-outline-variant text-on-surface rounded-xl hover:bg-surface-variant transition-all font-mono text-xs font-semibold">
            Return to Roadmap
          </button>
        </div>
      </div>
    );
  }

  // Active quiz screen — FULL SCREEN workspace
  if (testStarted && !testPassed) {
    return (
      <div className="h-screen w-screen bg-background flex flex-col overflow-hidden grid-bg text-on-background font-sans">
        {/* Full-width header with End Test button & Navigation */}
        <header className="h-14 border-b border-outline-variant bg-background flex items-center justify-between px-6 shrink-0 z-10 font-mono text-xs">
          <div className="flex items-center gap-3 text-on-surface-variant">
            <button
              onClick={handleClose}
              className="px-2.5 py-1 bg-surface-container border border-outline-variant rounded-lg text-on-surface hover:text-primary transition-colors flex items-center gap-1 font-semibold"
              title="Return to Roadmap"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              <span>Roadmap</span>
            </button>
            <span className="text-primary font-semibold">{roadmap?.title}</span>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-on-surface font-semibold">{node.title}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-on-surface-variant">
              Passing Score: <span className="text-primary font-bold">{node.passingScore || 70}%</span>
            </div>
            <button
              onClick={handleClose}
              className="px-3.5 py-1.5 bg-error/10 border border-error/30 text-error hover:bg-error/20 rounded-xl transition-all font-semibold flex items-center gap-1.5"
              title="End test and return to roadmap"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
              End Test
            </button>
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

  // Intro & Completion Screen
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 grid-bg font-sans">
      <div className="max-w-xl w-full bg-surface-container rounded-2xl p-6 md:p-8 shadow-2xl space-y-6 border border-outline-variant animate-scale-up">
        <div className="border-b border-outline-variant/40 pb-4 text-center space-y-1">
          <p className="text-xs font-mono font-bold text-primary tracking-wider uppercase">{roadmap?.title || "GuidedLearn Pathway"}</p>
          <h1 className="text-xl md:text-2xl font-bold text-on-surface tracking-tight">{node.title}</h1>
        </div>

        {!testStarted ? (
          /* Introduction Screen */
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">Test Overview</h2>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                You are about to start the evaluation for <span className="text-on-surface font-semibold">"{node.title}"</span>.
                Passing will mark this topic as completed and unlock downstream pathway nodes.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-surface-container/60 p-4 rounded-xl border border-outline-variant/40 font-mono">
              <div className="text-center">
                <span className="block text-[10px] text-on-surface-variant uppercase">Passing Score</span>
                <span className="text-lg font-bold text-primary">{node.passingScore || 70}%</span>
              </div>
              <div className="text-center">
                <span className="block text-[10px] text-on-surface-variant uppercase">Format</span>
                <span className="text-lg font-bold text-secondary">
                  {node.contentType === "SQL_TEST" ? "SQL Query" : "Multiple Choice"}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-3 border border-outline-variant bg-surface-container text-on-surface text-xs font-mono font-semibold rounded-xl hover:bg-surface-variant transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setTestStarted(true)}
                className="flex-1 py-3 bg-primary text-on-primary text-xs font-mono font-semibold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                Start Test
              </button>
            </div>
          </div>
        ) : (
          /* Completion Screen */
          <div className="text-center space-y-6 animate-fade-in">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-4xl">verified</span>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-primary font-mono">Test Passed!</h2>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Great job! You passed the assessment. Progress synced across your active workspace.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="w-full py-3 bg-primary text-on-primary font-mono text-xs font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Return to Roadmap
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

