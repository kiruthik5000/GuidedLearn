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
  
  // Resizing & expansion state for details panel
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
    navigate(`/roadmap/${roadmapId}/test/${selectedNode.id}`);
  };

  const handleNextLesson = () => {
    const currentIndex = nodes.findIndex(n => n.id === selectedNode?.id);
    if (currentIndex >= 0 && currentIndex < nodes.length - 1) {
      const nextNode = nodes[currentIndex + 1];
      if (nextNode) handleNodeClick(nextNode);
    }
  };

  const handlePrevLesson = () => {
    const currentIndex = nodes.findIndex(n => n.id === selectedNode?.id);
    if (currentIndex > 0) {
      const prevNode = nodes[currentIndex - 1];
      if (prevNode) handleNodeClick(prevNode);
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

      showToast(`Progress for "${selectedNode.title}" updated!`, "success");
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
    if (!text) return <p className="text-sm text-on-surface-variant italic">No study material content provided.</p>;

    let rawHtml = text
      .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="bg-surface-container border border-outline-variant rounded-xl p-4 my-4 overflow-x-auto"><code class="text-xs text-secondary font-mono">$2</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="bg-surface-container border border-outline-variant px-1.5 py-0.5 rounded text-xs text-primary font-mono">$1</code>')
      .replace(/^### (.+)$/gm, '<h4 class="text-base font-bold text-on-surface mt-5 mb-2">$1</h4>')
      .replace(/^## (.+)$/gm, '<h3 class="text-lg font-bold text-on-surface mt-6 mb-3">$1</h3>')
      .replace(/^# (.+)$/gm, '<h2 class="text-xl font-extrabold text-on-surface mt-6 mb-4 pb-2 border-b border-outline-variant/40">$1</h2>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-on-surface">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>')
      .replace(/^- (.+)$/gm, '<li class="ml-5 mb-1.5 text-sm text-on-surface-variant list-disc">$1</li>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');

    const cleanHtml = DOMPurify.sanitize(rawHtml);

    return <div className="prose-custom text-sm text-on-surface-variant leading-relaxed space-y-4 font-sans" dangerouslySetInnerHTML={{ __html: cleanHtml }} />;
  };

  return (
    <div className={`flex h-screen overflow-hidden bg-background text-on-background ${isResizing ? "select-none cursor-col-resize" : ""}`}>
      {/* Left Sidebar */}
      <aside className={`flex flex-col h-screen bg-surface-container-low border-r border-outline-variant/60 shrink-0 transition-all duration-300 z-30 ${
        leftSidebarOpen ? "w-64" : "w-0 overflow-hidden border-r-0"
      }`}>
        <div className="flex flex-col h-full p-4 space-y-4 w-64 font-sans">
          <div className="flex items-center justify-between px-1 mt-2">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center font-mono font-bold text-primary text-sm">
                GL
              </div>
              <h1 className="font-bold text-on-surface leading-tight text-base">GuidedLearn</h1>
            </div>
            <button
              onClick={() => setLeftSidebarOpen(false)}
              className="p-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant rounded-lg transition-colors flex items-center justify-center"
              title="Collapse Sidebar"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
          </div>

          <button onClick={() => navigate("/dashboard")} className="w-full flex items-center space-x-2.5 px-3 py-2 text-on-surface-variant hover:bg-surface-variant/60 hover:text-on-surface rounded-xl text-xs font-mono text-left transition-colors">
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Dashboard Overview</span>
          </button>

          <div className="border-t border-outline-variant/40 pt-3 space-y-1 overflow-y-auto flex-1 font-mono text-xs">
            <p className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-wider px-2 mb-2">Module Nodes</p>
            {nodes.filter(n => !n.isOptional).map((n) => {
              const status = getStatus(n.id);
              const locked = isLocked(n.id);
              return (
                <button
                  key={n._id}
                  onClick={() => handleNodeClick(n)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-left transition-all ${
                    selectedNode?.id === n.id
                      ? "bg-primary/10 border border-primary/30 text-primary font-semibold"
                      : locked
                        ? "text-on-surface-variant/40 cursor-not-allowed"
                        : "text-on-surface-variant hover:bg-surface-variant/50"
                  }`}
                >
                  <span className={`material-symbols-outlined text-[14px] ${
                    status === "DONE" ? "text-primary" : locked ? "text-on-surface-variant/30" : "text-on-surface-variant/60"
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
      <main className="flex-1 flex flex-col relative h-full min-w-0 bg-background">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-outline-variant bg-background flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-4 text-xs font-mono text-on-surface-variant">
            {!leftSidebarOpen && (
              <button
                onClick={() => setLeftSidebarOpen(true)}
                className="p-1.5 text-on-surface hover:bg-surface-variant rounded-xl transition-colors flex items-center justify-center border border-outline-variant bg-surface-container"
                title="Expand Sidebar"
              >
                <span className="material-symbols-outlined text-[18px]">menu</span>
              </button>
            )}
            <div className="flex items-center gap-2">
              <span onClick={() => navigate("/dashboard")} className="hover:text-primary cursor-pointer transition-colors">Roadmaps</span>
              <span className="material-symbols-outlined text-xs">chevron_right</span>
              <span className="text-on-surface font-semibold">{roadmap?.title || "Loading Pathway..."}</span>
            </div>
          </div>
        </header>

        {/* Interactive Nodes Winding Canvas */}
        <div className="flex-1 overflow-auto bg-background grid-bg p-8 flex items-start justify-center cursor-grab active:cursor-grabbing select-none" id="roadmap-canvas">
          {loading ? (
            <div className="text-on-surface-variant font-mono text-xs py-20 flex items-center gap-2">
              <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
              Rendering visual path canvas...
            </div>
          ) : error ? (
            <div className="text-error font-mono text-xs py-20">{error}</div>
          ) : (
            <div
              className="relative shrink-0 transition-all duration-300"
              style={{
                width: "820px",
                height: `${nodes.filter(n => !n.isOptional).length * 180 + 100}px`
              }}
            >
              {/* SVG Connecting Paths */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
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
                  const color = isCompleted ? "var(--primary)" : nextLocked ? "var(--outline)" : "var(--on-surface-variant)";

                  return (
                    <g key={`main-link-${i}`}>
                      <path
                        d={`M ${cx1} ${cy1} C ${cx1} ${(cy1+cy2)/2}, ${cx2} ${(cy1+cy2)/2}, ${cx2} ${cy2}`}
                        fill="none"
                        stroke={color}
                        strokeWidth={isCompleted ? "3.5" : "2"}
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
                    const color = isCompleted ? "var(--primary)" : "var(--outline)";

                    return (
                      <g key={`opt-link-${optNode.id}`}>
                        <path
                          d={`M ${cxMain} ${cyMain} Q ${(cxMain + cxOpt)/2} ${cyMain - 20}, ${cxOpt} ${cyOpt}`}
                          fill="none"
                          stroke={color}
                          strokeWidth="2"
                          strokeDasharray="5 3"
                        />
                      </g>
                    );
                  });
                })}
              </svg>

              {/* Node Components */}
              {nodes.filter(n => !n.isOptional).map((mainNode, i) => {
                const optionalNodes = nodes.filter(n => n.isOptional && n.parentId === mainNode.id);
                const mainStatus = getStatus(mainNode.id);
                const mainLocked = isLocked(mainNode.id);
                const isMainSelected = selectedNode && selectedNode.id === mainNode.id;

                const isLeft = i % 2 === 0;
                const xMain = isLeft ? 220 : 480;
                const yMain = 80 + i * 180;

                let mainBadge = "REQUIRED";
                let mainBadgeClass = "bg-primary/10 text-primary border border-primary/20";
                let mainIcon = "circle";

                if (mainLocked) {
                  mainBadge = "LOCKED";
                  mainBadgeClass = "bg-surface-container text-on-surface-variant/40 border border-outline-variant/40";
                  mainIcon = "lock";
                } else if (mainStatus === "DONE") {
                  mainBadge = "COMPLETED";
                  mainBadgeClass = "bg-primary/20 text-primary border border-primary/40 font-bold";
                  mainIcon = "check_circle";
                } else if (mainStatus === "IN_PROGRESS") {
                  mainBadge = "IN PROGRESS";
                  mainBadgeClass = "bg-tertiary/20 text-tertiary border border-tertiary/30";
                  mainIcon = "play_circle";
                }

                return (
                  <React.Fragment key={mainNode._id}>
                    <div
                      key={mainNode._id}
                      ref={el => nodeRefs.current[mainNode.id] = el}
                      onClick={() => handleNodeClick(mainNode)}
                      className={`absolute z-10 w-[220px] h-[84px] cursor-pointer group transition-all duration-200 ${mainLocked ? "opacity-60" : ""}`}
                      style={{ left: `${xMain}px`, top: `${yMain}px` }}
                    >
                      <div className={`h-full bg-surface-container border ${
                        isMainSelected ? "border-primary ring-2 ring-primary/40 shadow-md" : mainLocked ? "border-outline-variant/40" : "border-outline-variant hover:border-primary/60"
                      } rounded-2xl p-3.5 flex flex-col justify-between transition-all duration-200 active:scale-[0.98]`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[16px] text-primary">{mainIcon}</span>
                            <span className={`text-[9px] font-mono tracking-wider px-1.5 py-0.5 rounded-md ${mainBadgeClass}`}>
                              {mainBadge}
                            </span>
                          </div>
                          <span className="text-[9px] font-mono text-on-surface-variant">Step {i + 1}</span>
                        </div>
                        <h3 className={`text-xs font-bold truncate ${mainLocked ? "text-on-surface-variant/60" : "text-on-surface"}`}>{mainNode.title}</h3>
                      </div>
                    </div>

                    {optionalNodes.map((optNode) => {
                      const optStatus = getStatus(optNode.id);
                      const optLocked = isLocked(optNode.id);
                      const isOptSelected = selectedNode && selectedNode.id === optNode.id;
                      const xOpt = isLeft ? 10 : 610;
                      const yOpt = yMain;

                      let optBadge = "OPTIONAL";
                      let optBadgeClass = "bg-surface-container-high text-on-surface-variant border border-outline-variant/50";
                      let optIcon = "star";

                      if (optLocked) {
                        optBadge = "LOCKED";
                        optBadgeClass = "bg-surface-container text-on-surface-variant/40 border border-outline-variant/30";
                        optIcon = "lock";
                      } else if (optStatus === "DONE") {
                        optBadge = "COMPLETED";
                        optBadgeClass = "bg-primary/20 text-primary border border-primary/30";
                        optIcon = "check_circle";
                      }

                      return (
                        <div
                          key={optNode._id}
                          ref={el => nodeRefs.current[optNode.id] = el}
                          onClick={() => handleNodeClick(optNode)}
                          className={`absolute z-10 w-[180px] h-[84px] cursor-pointer group transition-all duration-200 ${optLocked ? "opacity-60" : ""}`}
                          style={{ left: `${xOpt}px`, top: `${yOpt}px` }}
                        >
                          <div className={`h-full bg-surface-container border border-dashed ${
                            isOptSelected ? "border-primary ring-2 ring-primary/40" : optLocked ? "border-outline-variant/40" : "border-outline-variant hover:border-primary/50"
                          } rounded-2xl p-3 flex flex-col justify-between transition-all duration-200 active:scale-[0.98]`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[15px] text-secondary">{optIcon}</span>
                                <span className={`text-[8px] font-mono tracking-wider px-1.5 py-0.5 rounded-md ${optBadgeClass}`}>
                                  {optBadge}
                                </span>
                              </div>
                            </div>
                            <h3 className={`text-xs font-bold truncate ${optLocked ? "text-on-surface-variant/60" : "text-on-surface"}`}>{optNode.title}</h3>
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

      {/* Node Details Resizable Drawer */}
      {selectedNode && (
        <aside
          className={`relative bg-surface-container border-l border-outline-variant h-full flex flex-col shrink-0 z-20 shadow-2xl transition-all ${
            isResizing ? "transition-none" : "duration-200"
          }`}
          style={{ width: isExpanded ? "100%" : `${detailWidth}px` }}
        >
          {/* DRAGGABLE RESIZE HANDLE */}
          {!isExpanded && (
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                setIsResizing(true);
              }}
              className="absolute left-0 top-0 bottom-0 w-2 -ml-1 cursor-col-resize hover:bg-primary/50 active:bg-primary z-30 group flex items-center justify-center"
              title="Drag to resize drawer"
            >
              <div className="w-0.5 h-8 bg-outline-variant group-hover:bg-primary rounded-full" />
            </div>
          )}

          {/* Drawer Header */}
          <div className="p-5 border-b border-outline-variant bg-background">
            <div className="flex items-center justify-between mb-3">
              <span className={`inline-block px-2.5 py-0.5 font-mono text-[10px] font-semibold rounded-md border ${
                getStatus(selectedNode.id) === "DONE" 
                  ? "bg-primary/10 border-primary/30 text-primary"
                  : "bg-surface-container-high border-outline-variant text-on-surface-variant"
              }`}>
                {getStatus(selectedNode.id)}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-xl transition-colors border border-outline-variant"
                  title={isExpanded ? "Restore" : "Maximize"}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isExpanded ? "fullscreen_exit" : "fullscreen"}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedNode(null)}
                  className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-xl transition-colors border border-outline-variant"
                  title="Close drawer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            <h2 className="text-lg font-bold text-on-surface leading-tight tracking-tight">{selectedNode.title}</h2>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">Overview</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {selectedNode.description || "No description provided."}
              </p>
            </div>

            {selectedNode.content && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">Module Study Material</h3>
                <div className="bg-surface-container-low rounded-2xl p-5 border border-outline-variant">
                  {renderMarkdown(selectedNode.content)}
                </div>
              </div>
            )}
          </div>

          {/* Drawer Actions */}
          <div className="p-5 border-t border-outline-variant bg-background flex flex-col gap-3">
            {selectedNode.contentType === "LESSON" ? (
              <button
                onClick={handleMarkComplete}
                className="w-full py-3 bg-primary text-on-primary font-mono text-xs font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>{getStatus(selectedNode.id) === "DONE" ? "Mark Uncompleted" : "Mark as Complete"}</span>
              </button>
            ) : (
              <button
                onClick={handleTakeTest}
                className="w-full py-3 bg-primary text-on-primary font-mono text-xs font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[18px]">quiz</span>
                <span>Take Evaluation Quiz</span>
              </button>
            )}

            <div className="flex gap-2">
              <button
                onClick={handlePrevLesson}
                disabled={nodes.findIndex(n => n.id === selectedNode?.id) <= 0}
                className="flex-1 py-2.5 bg-surface-container border border-outline-variant text-on-surface font-mono text-xs font-semibold rounded-xl hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>Previous</span>
              </button>
              <button
                onClick={handleNextLesson}
                disabled={nodes.findIndex(n => n.id === selectedNode?.id) >= nodes.length - 1}
                className="flex-1 py-2.5 bg-surface-container border border-outline-variant text-on-surface font-mono text-xs font-semibold rounded-xl hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                <span>Next</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

