import React, { useState, useEffect, useRef } from "react";
import api from "../config/api";
import DOMPurify from "dompurify";
import { useParams, useNavigate } from "react-router-dom";

export default function RoadmapView({ user, showToast }) {
  const { roadmapId } = useParams();
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedNode, setSelectedNode] = useState(null);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  
  // Dynamic resizing & expansion state for details panel
  const [detailWidth, setDetailWidth] = useState(480);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  const nodeRefs = useRef({});

  // Mouse move listener for resizing details panel
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      const newWidth = window.innerWidth - e.clientX;
      if (newWidth >= 320 && newWidth <= window.innerWidth - 120) {
        setDetailWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      if (isResizing) setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  const fetchRoadmapAndNodes = async (showLoadingSpinner = true) => {
    if (showLoadingSpinner) setLoading(true);
    try {
      const roadmapResponse = await api.get(`/api/roadmaps/${roadmapId}`);
      setRoadmap(roadmapResponse.data);

      const nodesResponse = await api.get(
        `/api/nodes?roadmapId=${roadmapId}&userId=${user._id}`
      );
      setNodes(nodesResponse.data);

      if (nodesResponse.data.length > 0) {
        setSelectedNode(prev => {
          if (prev) {
            const updated = nodesResponse.data.find(n => n.id === prev.id);
            return updated || nodesResponse.data[0];
          }
          return nodesResponse.data[0];
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load roadmap.");
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchRoadmapAndNodes(true);
    });

    let channel;
    const handleRefresh = () => fetchRoadmapAndNodes(false);

    try {
      channel = new BroadcastChannel("guidedlearn_progress");
      channel.onmessage = (event) => {
        if (event.data === "refresh") {
          handleRefresh();
        }
      };
    } catch (e) {
      console.warn("BroadcastChannel not supported:", e);
    }

    const handleStorageChange = (e) => {
      if (e.key === "guidedlearn_progress_refresh") {
        handleRefresh();
      }
    };
    window.addEventListener("storage", handleStorageChange);

    return () => {
      if (channel) channel.close();
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [roadmapId]);

  const getStatus = (nodeId) => {
    const foundNode = nodes.find(n => n.id === nodeId);
    return foundNode ? (foundNode.status || "NOT_STARTED") : "NOT_STARTED";
  };

  const isLocked = (nodeId) => {
    const foundNode = nodes.find(n => n.id === nodeId);
    return foundNode ? !!foundNode.locked : false;
  };

  const handleNodeClick = (node) => {
    if (node.locked) {
      const parent = nodes.find(n => n.id === node.parentId);
      showToast(`Complete "${parent?.title || node.parentId}" first to unlock this topic.`, "error");
      return;
    }
    setSelectedNode(node);
  };

  const handleTakeTest = () => {
    if (!selectedNode) return;
    const testUrl = `#/roadmap/${roadmapId}/test/${selectedNode.id}`;
    window.open(testUrl, "_blank");
  };

  const handleNextLesson = () => {
    const currentIndex = nodes.findIndex(n => n.id === selectedNode?.id);
    if (currentIndex >= 0 && currentIndex < nodes.length - 1) {
      const nextNode = nodes[currentIndex + 1];
      if (nextNode) handleNodeClick(nextNode);
    }
  };

  const handleMarkComplete = async () => {
    if (!selectedNode) return;
    const currentStatus = getStatus(selectedNode.id);
    const newStatus = currentStatus === "DONE" ? "NOT_STARTED" : "DONE";

    setNodes(prevNodes =>
      prevNodes.map(n =>
        n.id === selectedNode.id ? { ...n, status: newStatus } : n
      )
    );

    try {
      await api.post("/api/progress/mark", {
        userId: user._id,
        nodeId: selectedNode._id,
        resourceId: selectedNode._id,
        status: newStatus
      });

      showToast(`Progress for "${selectedNode.title}" updated successfully!`, "success");
      fetchRoadmapAndNodes(false);
    } catch (err) {
      setNodes(prevNodes =>
        prevNodes.map(n =>
          n.id === selectedNode.id ? { ...n, status: currentStatus } : n
        )
      );
      showToast(err.response?.data?.message || err.message || "Failed to update progress.", "error");
    }
  };

  const renderMarkdown = (text) => {
    if (!text) return <p className="text-sm text-on-surface-variant italic">No content available for this topic yet.</p>;

    let rawHtml = text
      .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="bg-surface-container-low border border-outline-variant rounded-lg p-3.5 my-4 overflow-x-auto"><code class="text-xs text-secondary font-mono">$2</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="bg-surface-container-low border border-outline-variant px-1.5 py-0.5 rounded text-xs text-primary font-mono">$1</code>')
      .replace(/^### (.+)$/gm, '<h4 class="text-base font-bold text-on-surface mt-5 mb-2.5">$1</h4>')
      .replace(/^## (.+)$/gm, '<h3 class="text-lg font-bold text-on-surface mt-6 mb-3">$1</h3>')
      .replace(/^# (.+)$/gm, '<h2 class="text-xl font-extrabold text-on-surface mt-6 mb-4 pb-1.5 border-b border-outline-variant/30">$1</h2>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-on-surface">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>')
      .replace(/^- (.+)$/gm, '<li class="ml-5 mb-2 text-sm text-on-surface-variant list-disc">$1</li>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');

    const cleanHtml = DOMPurify.sanitize(rawHtml);

    return <div className="prose-custom text-sm text-on-surface-variant leading-relaxed space-y-4" dangerouslySetInnerHTML={{ __html: cleanHtml }} />;
  };

  return (
    <div className={`flex h-screen overflow-hidden bg-background text-on-background ${isResizing ? "select-none cursor-col-resize" : ""}`}>
      {/* Sidebar */}
      <aside className={`flex flex-col h-screen bg-surface-container-low border-r border-outline-variant shrink-0 transition-all duration-300 z-30 ${
        leftSidebarOpen ? "w-64" : "w-0 overflow-hidden border-r-0"
      }`}>
        <div className="flex flex-col h-full p-4 space-y-2 w-64">
          <div className="flex items-center justify-between mb-8 px-2 mt-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>menu_book</span>
              </div>
              <h1 className="font-bold text-primary leading-tight text-lg">GuidedLearn</h1>
            </div>
            <button
              onClick={() => setLeftSidebarOpen(false)}
              className="p-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant rounded-lg transition-colors flex items-center justify-center"
              title="Collapse Sidebar"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
          </div>
          <nav className="flex-1 space-y-1">
            <button onClick={() => navigate("/dashboard")} className="w-full flex items-center space-x-3 px-3 py-2.5 text-on-surface-variant hover:bg-surface-variant hover:text-on-surface rounded-lg text-sm text-left">
              <span className="material-symbols-outlined">arrow_back</span>
              <span>Back to Dashboard</span>
            </button>
          </nav>

          <div className="border-t border-outline-variant pt-3 space-y-1 overflow-y-auto">
            <p className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-wider px-2 mb-2">Topics</p>
            {nodes.filter(n => !n.isOptional).map((n) => {
              const status = getStatus(n.id);
              const locked = isLocked(n.id);
              return (
                <button
                  key={n._id}
                  onClick={() => handleNodeClick(n)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-left transition-all ${
                    selectedNode?.id === n.id
                      ? "bg-primary/15 text-primary font-semibold"
                      : locked
                        ? "text-on-surface-variant/40 cursor-not-allowed"
                        : "text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  <span className={`material-symbols-outlined text-[14px] ${
                    status === "DONE" ? "text-secondary" : locked ? "text-on-surface-variant/30" : "text-on-surface-variant/60"
                  }`}>
                    {status === "DONE" ? "check_circle" : locked ? "lock" : "circle"}
                  </span>
                  <span className="truncate">{n.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Canvas Area */}
      <main className="flex-1 flex flex-col relative h-full min-w-0 bg-surface">
        {/* Top Context Bar */}
        <header className="h-16 border-b border-outline-variant bg-surface-container/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-4 text-sm text-on-surface-variant">
            {!leftSidebarOpen && (
              <button
                onClick={() => setLeftSidebarOpen(true)}
                className="p-1.5 text-on-surface hover:bg-surface-variant rounded-lg transition-colors flex items-center justify-center border border-outline-variant bg-surface-container"
                title="Expand Sidebar"
              >
                <span className="material-symbols-outlined">menu</span>
              </button>
            )}
            <div className="flex items-center gap-2">
              <span onClick={() => navigate("/dashboard")} className="hover:text-primary cursor-pointer transition-colors">Roadmaps</span>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span className="text-on-surface font-medium">{roadmap?.title || "Loading..."}</span>
            </div>
          </div>
        </header>

        {/* Interactive Nodes Canvas */}
        <div className="flex-1 overflow-auto bg-background grid-bg p-8 flex items-start justify-center cursor-grab active:cursor-grabbing select-none" id="roadmap-canvas">
          {loading ? (
            <div className="text-on-surface-variant text-sm py-20">Loading nodes...</div>
          ) : error ? (
            <div className="text-error text-sm py-20">{error}</div>
          ) : (
            <div
              className="relative shrink-0 transition-all duration-300"
              style={{
                width: "820px",
                height: `${nodes.filter(n => !n.isOptional).length * 180 + 100}px`
              }}
            >
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                <defs>
                  <filter id="glow-heavy" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                  <filter id="glow-light" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {nodes.filter(n => !n.isOptional).map((mainNode, i, arr) => {
                  if (i === arr.length - 1) return null;
                  const nextNode = arr[i + 1];

                  const isLeft1 = i % 2 === 0;
                  const cx1 = isLeft1 ? 220 + 110 : 480 + 110;
                  const cy1 = 80 + i * 180 + 40;

                  const isLeft2 = (i + 1) % 2 === 0;
                  const cx2 = isLeft2 ? 220 + 110 : 480 + 110;
                  const cy2 = 80 + (i + 1) * 180 + 40;

                  const isCompleted = getStatus(mainNode.id) === "DONE" && getStatus(nextNode.id) !== "NOT_STARTED";
                  const nextLocked = isLocked(nextNode.id);
                  const color = isCompleted ? "#4edea3" : nextLocked ? "#302f3e" : "#464555";
                  const glowColor = isCompleted ? "rgba(78, 222, 163, 0.3)" : "rgba(195, 192, 255, 0.1)";

                  return (
                    <g key={`main-link-${i}`}>
                      {isCompleted && (
                        <path
                          d={`M ${cx1} ${cy1} C ${cx1} ${(cy1+cy2)/2}, ${cx2} ${(cy1+cy2)/2}, ${cx2} ${cy2}`}
                          fill="none"
                          stroke={glowColor}
                          strokeWidth="10"
                          filter="url(#glow-heavy)"
                        />
                      )}
                      <path
                        d={`M ${cx1} ${cy1} C ${cx1} ${(cy1+cy2)/2}, ${cx2} ${(cy1+cy2)/2}, ${cx2} ${cy2}`}
                        fill="none"
                        stroke={color}
                        strokeWidth="3.5"
                        strokeDasharray={nextLocked ? "6 4" : "none"}
                        className="transition-all duration-300"
                      />
                    </g>
                  );
                })}

                {nodes.filter(n => !n.isOptional).map((mainNode, i) => {
                  const optionalNodes = nodes.filter(n => n.isOptional && n.parentId === mainNode.id);
                  if (optionalNodes.length === 0) return null;

                  const isLeft = i % 2 === 0;
                  const cxMain = isLeft ? 220 + 110 : 480 + 110;
                  const cyMain = 80 + i * 180 + 40;

                  return optionalNodes.map((optNode) => {
                    const cxOpt = isLeft ? 10 + 90 : 610 + 90;
                    const cyOpt = cyMain;
                    const isCompleted = getStatus(optNode.id) === "DONE";
                    const color = isCompleted ? "#4edea3" : "#464555";

                    return (
                      <g key={`opt-link-${optNode.id}`}>
                        <path
                          d={`M ${cxMain} ${cyMain} Q ${(cxMain + cxOpt)/2} ${cyMain - 20}, ${cxOpt} ${cyOpt}`}
                          fill="none"
                          stroke={color}
                          strokeWidth="2"
                          strokeDasharray="5 3"
                          className="transition-all duration-300"
                        />
                      </g>
                    );
                  });
                })}
              </svg>

              {nodes.filter(n => !n.isOptional).map((mainNode, i) => {
                const optionalNodes = nodes.filter(n => n.isOptional && n.parentId === mainNode.id);
                const mainStatus = getStatus(mainNode.id);
                const mainLocked = isLocked(mainNode.id);
                const isMainSelected = selectedNode && selectedNode.id === mainNode.id;

                const isLeft = i % 2 === 0;
                const xMain = isLeft ? 220 : 480;
                const yMain = 80 + i * 180;

                let mainBadge = "REQUIRED";
                let mainBadgeClass = "bg-primary-container/20 text-primary border border-primary/30";
                let mainIcon = "circle";
                let mainIconColor = "text-primary";

                if (mainLocked) {
                  mainBadge = "LOCKED";
                  mainBadgeClass = "bg-surface-variant/40 text-on-surface-variant/50 border border-outline-variant/30";
                  mainIcon = "lock";
                  mainIconColor = "text-on-surface-variant/40";
                } else if (mainStatus === "DONE") {
                  mainBadge = "COMPLETED";
                  mainBadgeClass = "bg-secondary/20 text-secondary border border-secondary/30";
                  mainIcon = "check_circle";
                  mainIconColor = "text-secondary";
                } else if (mainStatus === "IN_PROGRESS") {
                  mainBadge = "IN PROGRESS";
                  mainBadgeClass = "bg-tertiary/20 text-tertiary border border-tertiary/30";
                  mainIcon = "play_circle";
                  mainIconColor = "text-tertiary";
                }

                return (
                  <React.Fragment key={mainNode._id}>
                    <div
                      ref={el => nodeRefs.current[mainNode.id] = el}
                      onClick={() => handleNodeClick(mainNode)}
                      className={`absolute z-10 w-[220px] h-[80px] cursor-pointer group transition-all duration-300 ${mainLocked ? "opacity-50" : ""}`}
                      style={{ left: `${xMain}px`, top: `${yMain}px` }}
                    >
                      <div className={`h-full bg-surface-container-highest/95 backdrop-blur border ${
                        isMainSelected ? "border-primary ring-2 ring-primary/30" : mainLocked ? "border-outline-variant/40" : "border-outline-variant hover:border-outline"
                      } rounded-xl p-3.5 shadow-xl transition-all duration-200 ${mainLocked ? "" : "hover:scale-[1.03]"} flex flex-col justify-between`}>
                        {mainStatus === "IN_PROGRESS" && (
                          <div className="absolute -inset-1 border border-tertiary rounded-xl pulse-ring opacity-30 -z-10"></div>
                        )}
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-1.5">
                            <span className={`material-symbols-outlined text-[18px] ${mainIconColor}`}>{mainIcon}</span>
                            <span className={`text-[8px] font-bold tracking-wider px-1.5 py-0.5 rounded ${mainBadgeClass}`}>
                              {mainBadge}
                            </span>
                          </div>
                          <span className="text-[9px] uppercase font-bold text-on-surface-variant/70">Step {i + 1}</span>
                        </div>
                        <h3 className={`text-xs font-bold truncate ${mainLocked ? "text-on-surface-variant/50" : "text-on-surface"}`}>{mainNode.title}</h3>
                      </div>
                    </div>

                    {optionalNodes.map((optNode) => {
                      const optStatus = getStatus(optNode.id);
                      const optLocked = isLocked(optNode.id);
                      const isOptSelected = selectedNode && selectedNode.id === optNode.id;
                      const xOpt = isLeft ? 10 : 610;
                      const yOpt = yMain;

                      let optBadge = "OPTIONAL";
                      let optBadgeClass = "bg-outline-variant/30 text-on-surface-variant border border-outline-variant/40";
                      let optIcon = "star";
                      let optIconColor = "text-on-surface-variant";

                      if (optLocked) {
                        optBadge = "LOCKED";
                        optBadgeClass = "bg-surface-variant/40 text-on-surface-variant/50 border border-outline-variant/30";
                        optIcon = "lock";
                        optIconColor = "text-on-surface-variant/40";
                      } else if (optStatus === "DONE") {
                        optBadge = "COMPLETED";
                        optBadgeClass = "bg-secondary/20 text-secondary border border-secondary/30";
                        optIcon = "stars";
                        optIconColor = "text-secondary";
                      } else if (optStatus === "IN_PROGRESS") {
                        optBadge = "IN PROGRESS";
                        optBadgeClass = "bg-tertiary/20 text-tertiary border border-tertiary/30";
                        optIcon = "pending";
                        optIconColor = "text-tertiary";
                      }

                      return (
                        <div
                          key={optNode._id}
                          ref={el => nodeRefs.current[optNode.id] = el}
                          onClick={() => handleNodeClick(optNode)}
                          className={`absolute z-10 w-[180px] h-[80px] cursor-pointer group transition-all duration-300 ${optLocked ? "opacity-50" : ""}`}
                          style={{ left: `${xOpt}px`, top: `${yOpt}px` }}
                        >
                          <div className={`h-full bg-surface-container/90 backdrop-blur border ${
                            isOptSelected ? "border-primary ring-2 ring-primary/30" : optLocked ? "border-outline-variant/30" : "border-outline-variant/60 hover:border-outline"
                          } rounded-xl p-3 shadow-xl transition-all duration-200 ${optLocked ? "" : "hover:scale-[1.03]"} border-dashed flex flex-col justify-between`}>
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center space-x-1.5">
                                <span className={`material-symbols-outlined text-[16px] ${optIconColor}`}>{optIcon}</span>
                                <span className={`text-[8px] font-bold tracking-wider px-1.5 py-0.5 rounded ${optBadgeClass}`}>
                                  {optBadge}
                                </span>
                              </div>
                              <span className="text-[8px] font-bold text-primary">Extra</span>
                            </div>
                            <h3 className={`text-xs font-bold truncate ${optLocked ? "text-on-surface-variant/50" : "text-on-surface"}`}>{optNode.title}</h3>
                          </div>
                        </div>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Details Side Panel (Now Resizable & Expandable) */}
      {selectedNode && (
        <aside
          className={`relative bg-surface-container-high border-l border-outline-variant h-full flex flex-col shrink-0 z-20 shadow-[-10px_0_20px_rgba(0,0,0,0.15)] transition-all ${
            isResizing ? "transition-none" : "duration-200"
          }`}
          style={{ width: isExpanded ? "100%" : `${detailWidth}px` }}
        >
          {/* DRAGGABLE RESIZE HANDLE ON LEFT EDGE */}
          {!isExpanded && (
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                setIsResizing(true);
              }}
              className="absolute left-0 top-0 bottom-0 w-2 -ml-1 cursor-col-resize hover:bg-primary/50 active:bg-primary z-30 group flex items-center justify-center"
              title="Drag to resize panel"
            >
              <div className="w-0.5 h-8 bg-outline-variant group-hover:bg-primary rounded-full"></div>
            </div>
          )}

          {/* Header Bar with Expand & Close Actions */}
          <div className="p-5 border-b border-outline-variant bg-surface-container-high/90 backdrop-blur-md">
            <div className="flex items-center justify-between mb-3">
              <span className={`inline-block px-2.5 py-0.5 font-bold text-[10px] rounded border ${
                getStatus(selectedNode.id) === "DONE" 
                  ? "bg-secondary/10 border-secondary/30 text-secondary"
                  : getStatus(selectedNode.id) === "IN_PROGRESS"
                    ? "bg-tertiary/10 border-tertiary/30 text-tertiary"
                    : "bg-primary/10 border-primary/20 text-primary"
              }`}>
                {getStatus(selectedNode.id)}
              </span>

              {/* Action Buttons: Expand / Minimize / Close */}
              <div className="flex items-center space-x-2">
                {selectedNode.bestScore > 0 && (
                  <span className="text-[10px] text-on-surface-variant mr-2">Best Attempt: {selectedNode.bestScore}%</span>
                )}
                
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant rounded-lg transition-colors flex items-center justify-center border border-outline-variant/40"
                  title={isExpanded ? "Restore panel size" : "Maximize panel"}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isExpanded ? "fullscreen_exit" : "fullscreen"}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedNode(null)}
                  className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant rounded-lg transition-colors flex items-center justify-center border border-outline-variant/40"
                  title="Close panel"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            <h2 className="text-lg font-bold text-on-surface leading-tight">{selectedNode.title}</h2>
            {selectedNode.contentType !== "CONTENT_ONLY" && (
              <p className="text-xs text-on-surface-variant mt-1">Passing Score: {selectedNode.passingScore || 70}%</p>
            )}
          </div>

          {/* Details Content Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-on-surface mb-2">Description</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {selectedNode.description || "No description provided for this module."}
              </p>
            </div>

            {selectedNode.content && (
              <div>
                <h3 className="text-sm font-semibold text-on-surface mb-3">Study Guide</h3>
                <div className="bg-surface border border-outline-variant/60 rounded-xl p-4 shadow-sm">
                  {renderMarkdown(selectedNode.content)}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-on-surface">Curated Learning Resources</h3>
              
              <div className="flex items-center gap-3 p-3 bg-surface border border-outline-variant rounded-lg">
                <span className="material-symbols-outlined text-primary">description</span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-on-surface truncate">Official Documentation</h4>
                  <p className="text-[10px] text-on-surface-variant">Article • 15 min read</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-surface border border-outline-variant rounded-lg">
                <span className="material-symbols-outlined text-error">play_circle</span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-on-surface truncate">Concept Walkthrough Video</h4>
                  <p className="text-[10px] text-on-surface-variant">Video • 20 mins</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer controls */}
          <div className="p-5 border-t border-outline-variant bg-surface-container-high">
            {getStatus(selectedNode.id) === "DONE" ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={selectedNode.contentType === "CONTENT_ONLY" ? handleMarkComplete : handleTakeTest}
                  className="flex items-center justify-center gap-2 rounded-lg border border-outline bg-surface hover:bg-surface-container py-2.5 text-sm font-medium transition"
                >
                  <span className="material-symbols-outlined">
                    {selectedNode.contentType === "CONTENT_ONLY" ? "menu_book" : "replay"}
                  </span>
                  {selectedNode.contentType === "CONTENT_ONLY" ? "Review" : "Retake"}
                </button>

                <button
                  onClick={handleNextLesson}
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary text-on-primary hover:bg-primary/90 py-2.5 text-sm font-semibold transition shadow"
                >
                  Next Lesson
                  <span className="material-symbols-outlined">
                    arrow_forward
                  </span>
                </button>
              </div>
            ) : (
              <>
                {selectedNode.contentType === "CONTENT_ONLY" ? (
                  <button
                    onClick={handleMarkComplete}
                    className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 transition flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined align-middle">
                      check_circle
                    </span>
                    Mark as Complete
                  </button>
                ) : (
                  <button
                    onClick={handleTakeTest}
                    className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 transition flex items-center justify-center gap-2 shadow-md"
                  >
                    <span className="material-symbols-outlined">
                      {selectedNode.contentType === "SQL_TEST" ? "database" : "quiz"}
                    </span>
                    {selectedNode.contentType === "SQL_TEST" ? "Take SQL Test" : "Take Practice Quiz"}
                  </button>
                )}
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
