import React, { useState, useEffect } from "react";
import api from "../config/api";

function TablePreview({ title, rows }) {
  if (!rows || !Array.isArray(rows) || rows.length === 0) {
    return (
      <div className="bg-surface-container/60 border border-outline-variant/40 rounded-xl p-3 text-xs text-on-surface-variant/60 font-mono italic text-center">
        {title}: [No rows returned]
      </div>
    );
  }
  const keys = Object.keys(rows[0]);
  return (
    <div className="space-y-1.5 flex-1 min-w-[280px] font-mono">
      <div className="flex items-center justify-between text-xs font-bold text-on-surface-variant uppercase tracking-wider px-1">
        <span>{title}</span>
        <span className="text-[10px] font-normal text-on-surface-variant/70">{rows.length} row{rows.length !== 1 ? "s" : ""}</span>
      </div>
      <div className="max-h-64 overflow-auto border border-outline-variant/50 rounded-xl bg-surface-container/80 shadow-inner">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="sticky top-0 bg-surface-variant text-on-surface-variant font-semibold border-b border-outline-variant/40 shadow-sm z-10">
            <tr>
              {keys.map(k => (
                <th key={k} className="px-3.5 py-2.5 whitespace-nowrap bg-surface-variant">{k}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/20 text-on-surface">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-surface-variant/40 transition-colors">
                {keys.map(k => (
                  <td key={k} className="px-3.5 py-2 whitespace-nowrap">{String(row[k] ?? "NULL")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SqlTestPanel({ nodeId, nodeCustomId, passingScore, user, showToast, onPass }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [evaluatingQuestionId, setEvaluatingQuestionId] = useState(null);
  const [result, setResult] = useState(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [questionEvaluations, setQuestionEvaluations] = useState({}); // { [questionId]: { passed: boolean } }

  // LeetCode-style bottom drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState(null);

  useEffect(() => {
    fetchQuestions();
  }, [nodeCustomId]);

  const fetchQuestions = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setActiveIdx(0);
    setDrawerOpen(false);
    setDrawerContent(null);
    try {
      const res = await api.get(`/api/nodes/${nodeCustomId}/sql-questions`);
      setQuestions(res.data);
      const initialAnswers = {};
      res.data.forEach(q => {
        initialAnswers[q.id] = "";
      });
      setAnswers(initialAnswers);
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to load SQL questions.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleQueryChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleKeyDown = (e, questionId) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const { selectionStart, selectionEnd, value } = e.target;
      const newValue = value.substring(0, selectionStart) + "  " + value.substring(selectionEnd);
      handleQueryChange(questionId, newValue);
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = selectionStart + 2;
      }, 0);
    }
  };

  // Submit single question evaluation directly
  const handleSingleSubmit = async (questionId) => {
    const query = answers[questionId];
    if (!query || query.trim() === "") {
      showToast("Please write a SQL query before evaluating.", "error");
      return;
    }

    setEvaluatingQuestionId(questionId);
    try {
      const formattedAnswers = [{ questionId, answer: query.trim() }];
      const res = await api.post(`/api/nodes/${nodeCustomId}/submit-sql`, {
        userId: user._id,
        answers: formattedAnswers
      });

      const singleEval = res.data.evaluations?.find(e => e.questionId === questionId) || {
        passed: res.data.passed,
        userQuery: query,
        evaluation: null
      };

      setQuestionEvaluations(prev => ({
        ...prev,
        [questionId]: { passed: singleEval.passed }
      }));

      setDrawerContent({
        passed: singleEval.passed,
        userQuery: query,
        evaluation: singleEval.evaluation,
        questionIndex: activeIdx,
        score: res.data.score
      });
      setDrawerOpen(true);

      if (singleEval.passed) {
        showToast("Query evaluated successfully! Correct output.", "success");
      } else {
        showToast("Query mismatch or syntax error. Inspect drawer below.", "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to evaluate query.", "error");
    } finally {
      setEvaluatingQuestionId(null);
    }
  };

  // Submit all questions
  const handleAllSubmit = async () => {
    const answeredCount = Object.values(answers).filter(val => val && val.trim() !== "").length;
    if (answeredCount === 0) {
      showToast("Please write a query for at least one question.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer: answer.trim()
      }));

      const res = await api.post(`/api/nodes/${nodeCustomId}/submit-sql`, {
        userId: user._id,
        answers: formattedAnswers
      });

      setResult(res.data);

      if (Array.isArray(res.data.evaluations)) {
        const newEvals = {};
        res.data.evaluations.forEach(ev => {
          newEvals[ev.questionId] = { passed: ev.passed };
        });
        setQuestionEvaluations(newEvals);
      }

      const currentEval = res.data.evaluations?.[activeIdx] || res.data.evaluations?.[0];
      setDrawerContent({
        passed: res.data.passed,
        userQuery: answers[questions[activeIdx]?.id] || "",
        evaluation: currentEval?.evaluation,
        questionIndex: activeIdx,
        score: res.data.score,
        total: res.data.total,
        correctCount: res.data.correctCount
      });
      setDrawerOpen(true);

      if (res.data.passed) {
        showToast(`SQL Test passed with ${res.data.score}%! Node completed.`, "success");
        if (onPass) onPass();
      } else {
        showToast(`Score: ${res.data.score}%. Need ${passingScore}% to pass.`, "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to submit SQL answers.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 font-mono text-xs text-on-surface-variant gap-2">
        <span className="material-symbols-outlined animate-spin text-primary text-xl">progress_activity</span>
        Loading SQL test suite...
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 font-mono">
        <span className="material-symbols-outlined text-4xl text-on-surface-variant/40">database</span>
        <p className="text-sm text-on-surface-variant">No SQL questions available for this topic yet.</p>
      </div>
    );
  }

  const currentQuestion = questions[activeIdx];
  const currentAnswer = answers[currentQuestion.id] || "";
  const isEvaluatingCurrent = evaluatingQuestionId === currentQuestion.id;

  const isQuestionAnswered = (qId) => {
    const val = answers[qId];
    return val && val.trim() !== "";
  };

  return (
    <div className="relative flex flex-col md:flex-row gap-6 items-stretch h-full w-full font-sans">
      {/* Left Sidebar Question Nav */}
      <div className="w-full md:w-48 bg-surface-container-low/50 border border-outline-variant/50 rounded-2xl p-4 shrink-0 flex flex-col justify-between space-y-4">
        <div>
          <h4 className="text-[10px] font-mono font-bold text-on-surface-variant/60 uppercase tracking-widest mb-3">SQL Queries</h4>
          <div className="grid grid-cols-5 md:grid-cols-1 gap-2 font-mono">
            {questions.map((q, idx) => {
              const active = activeIdx === idx;
              const hasText = isQuestionAnswered(q.id);
              const evalStatus = questionEvaluations[q.id]; // undefined, { passed: true/false }

              let statusStyle = "bg-surface-container border-outline-variant/60 text-on-surface-variant hover:border-primary/50";
              let icon = null;

              if (active) {
                statusStyle = "bg-primary text-on-primary border-primary font-semibold shadow-md";
              } else if (evalStatus) {
                if (evalStatus.passed) {
                  statusStyle = "bg-primary/10 border-primary/40 text-primary";
                  icon = <span className="hidden md:inline material-symbols-outlined text-[14px] font-bold text-primary">check_circle</span>;
                } else {
                  statusStyle = "bg-error/10 border-error/40 text-error";
                  icon = <span className="hidden md:inline material-symbols-outlined text-[14px] font-bold text-error">cancel</span>;
                }
              } else if (hasText) {
                statusStyle = "bg-surface-variant/80 border-outline-variant text-on-surface";
                icon = <span className="hidden md:inline material-symbols-outlined text-[14px] text-on-surface-variant">edit_note</span>;
              }

              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setActiveIdx(idx);
                    if (result?.evaluations) {
                      const ev = result.evaluations.find(e => e.questionId === q.id);
                      if (ev) {
                        setDrawerContent({
                          passed: ev.passed,
                          userQuery: answers[q.id] || "",
                          evaluation: ev.evaluation,
                          questionIndex: idx,
                          score: result.score
                        });
                      }
                    }
                  }}
                  className={`py-2 px-3 rounded-xl text-xs text-center md:text-left transition-all border ${statusStyle} flex items-center justify-center md:justify-between gap-1.5`}
                >
                  <span className="truncate">Query Q{idx + 1}</span>
                  {!active && icon}
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Submit Button */}
        <button
          onClick={handleAllSubmit}
          disabled={submitting}
          className="w-full py-3 bg-secondary text-on-secondary font-mono text-xs font-semibold rounded-xl hover:bg-secondary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-secondary/20 active:scale-[0.98]"
        >
          {submitting ? (
            <>
              <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
              Evaluating All...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[16px]">task_alt</span>
              Submit All Queries
            </>
          )}
        </button>
      </div>

      {/* Main SQL Editor Workspace */}
      <div className="flex-1 flex flex-col justify-between glass-panel border border-outline-variant/60 rounded-2xl p-6 space-y-6 relative overflow-hidden">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch flex-1">
          {/* Question & Schema */}
          <div className="space-y-4 flex flex-col justify-between overflow-y-auto max-h-[600px] pr-1">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="bg-primary/10 text-primary text-[10px] font-mono font-semibold rounded-lg px-2.5 py-1 border border-primary/20 uppercase">
                  Question {activeIdx + 1} of {questions.length}
                </span>
                <span className="bg-secondary/10 text-secondary text-[10px] font-mono font-semibold rounded-lg px-2.5 py-1 border border-secondary/20 uppercase">
                  SQL Execution
                </span>
              </div>
              
              <h3 className="text-base sm:text-lg font-bold text-on-surface leading-relaxed whitespace-pre-wrap">
                {currentQuestion.questionText}
              </h3>

              {/* Table Schemas */}
              {(() => {
                const images = Array.isArray(currentQuestion.tableImages)
                  ? currentQuestion.tableImages
                  : typeof currentQuestion.tableImages === "string" && currentQuestion.tableImages.trim()
                    ? [currentQuestion.tableImages]
                    : [];
                if (images.length === 0) return null;

                return (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-on-surface-variant uppercase tracking-wider">
                      <span className="material-symbols-outlined text-sm text-primary">schema</span>
                      <span>Table Schemas</span>
                    </div>
                    <div className="flex flex-col gap-3">
                      {images.map((imgSrc, imgIdx) => {
                        const formattedSrc = imgSrc.startsWith("http") || imgSrc.startsWith("data:") || imgSrc.startsWith("/")
                          ? imgSrc
                          : `/${imgSrc}`;
                        return (
                          <a
                            key={imgIdx}
                            href={formattedSrc}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block group relative overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container/60 p-2 transition-all hover:border-primary/50"
                            title="Click to view full schema"
                          >
                            <img
                              src={formattedSrc}
                              alt={`Table Schema ${imgIdx + 1}`}
                              className="w-full h-auto object-contain rounded-lg max-h-72"
                            />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
            
            <p className="text-[11px] font-mono text-on-surface-variant">
              Worth {currentQuestion.points || 1} point{currentQuestion.points !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Interactive SQL Code Editor */}
          <div className="flex flex-col h-full min-h-[260px] space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-widest">SQL Workspace</span>
              
              <button
                onClick={() => handleSingleSubmit(currentQuestion.id)}
                disabled={isEvaluatingCurrent || !currentAnswer.trim()}
                className="py-1.5 px-3 bg-primary text-on-primary font-bold rounded-lg hover:bg-primary/90 transition-all text-xs flex items-center gap-1.5 disabled:opacity-40 shadow-sm active:scale-[0.98]"
              >
                {isEvaluatingCurrent ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[14px]">progress_activity</span>
                    Executing...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[14px]">play_arrow</span>
                    Run Query
                  </>
                )}
              </button>
            </div>

            <div className="flex-1 relative">
              <textarea
                value={currentAnswer}
                onChange={(e) => handleQueryChange(currentQuestion.id, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, currentQuestion.id)}
                placeholder="-- Enter your SQL query below&#10;SELECT * FROM employees WHERE department = 'Engineering';"
                className="w-full h-full min-h-[220px] bg-surface-container border border-outline-variant/70 rounded-xl p-4 text-xs text-primary font-mono leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all shadow-inner"
              />
            </div>
          </div>
        </div>

        {/* Footer Next/Previous Controls */}
        <div className="border-t border-outline-variant/40 pt-4 flex justify-between items-center text-xs font-mono">
          <button
            onClick={() => setActiveIdx(prev => Math.max(0, prev - 1))}
            disabled={activeIdx === 0}
            className="px-4 py-2 border border-outline-variant bg-surface-container text-on-surface rounded-xl hover:bg-surface-variant transition-all disabled:opacity-30 flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">chevron_left</span>
            Previous
          </button>

          <span className="text-on-surface-variant">
            {Object.values(answers).filter(val => val && val.trim() !== "").length} of {questions.length} Answered
          </span>

          <button
            onClick={() => setActiveIdx(prev => Math.min(questions.length - 1, prev + 1))}
            disabled={activeIdx === questions.length - 1}
            className="px-4 py-2 bg-surface-container border border-outline-variant text-on-surface rounded-xl hover:bg-surface-variant transition-all disabled:opacity-30 flex items-center gap-1"
          >
            Next
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

      </div>

      {/* LEETCODE-STYLE QUERY RESULTS DRAWER */}
      {drawerOpen && drawerContent && (
        <div className="fixed inset-x-0 bottom-0 z-50 p-6 bg-background/95 backdrop-blur-xl border-t border-outline-variant/60 shadow-2xl transition-all duration-300 max-h-[75vh] flex flex-col rounded-t-2xl font-sans">
          
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/40 shrink-0 font-mono">
            <div className="flex items-center gap-3">
              <span className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-lg uppercase tracking-wider ${
                drawerContent.passed
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-error/20 text-error border border-error/30"
              }`}>
                <span className="material-symbols-outlined text-[16px]">
                  {drawerContent.passed ? "check_circle" : "cancel"}
                </span>
                {drawerContent.passed ? "Accepted" : "Wrong Answer / Execution Error"}
              </span>

              <span className="text-xs text-on-surface-variant">
                Query Q{drawerContent.questionIndex + 1} Output Evaluation
              </span>
            </div>

            <button
              onClick={() => setDrawerOpen(false)}
              className="p-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-variant rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <div className="overflow-y-auto py-4 space-y-4 flex-1 font-mono text-xs">
            <div className="bg-surface-container p-3.5 rounded-xl border border-outline-variant/50 text-primary leading-relaxed">
              <strong className="text-on-surface-variant font-sans uppercase tracking-wider block text-[10px] mb-1">Submitted Query:</strong>
              {drawerContent.userQuery || "(No query written)"}
            </div>

            {drawerContent.evaluation?.error ? (
              <div className="p-4 bg-error-container/30 border border-error/40 rounded-xl text-error">
                <strong className="block mb-1 font-sans font-bold text-xs">SQL Error Trace:</strong>
                {drawerContent.evaluation.error}
              </div>
            ) : (
              <div className="flex flex-col md:flex-row gap-6 items-start justify-between">
                <TablePreview title="Expected Result Table" rows={drawerContent.evaluation?.expectedResult} />
                <TablePreview title="Your Query Result Table" rows={drawerContent.evaluation?.userResults} />
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

