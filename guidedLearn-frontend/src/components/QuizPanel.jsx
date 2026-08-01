import React, { useState, useEffect } from "react";
import api from "../config/api";

export default function QuizPanel({ nodeId, nodeCustomId, passingScore, user, showToast, onPass }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [nodeCustomId]);

  const fetchQuestions = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setActiveIdx(0);
    setShowReview(false);
    try {
      const res = await api.get(`/api/nodes/${nodeCustomId}/questions`);
      setQuestions(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to load questions.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionId, value, isMultiple) => {
    if (result && !showReview) return;
    setAnswers(prev => {
      if (isMultiple) {
        const current = prev[questionId] || [];
        const exists = current.includes(value);
        return {
          ...prev,
          [questionId]: exists ? current.filter(v => v !== value) : [...current, value]
        };
      }
      return { ...prev, [questionId]: value };
    });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length === 0) {
      showToast("Please answer at least one question.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer
      }));

      const res = await api.post(`/api/nodes/${nodeCustomId}/submit`, {
        userId: user._id,
        answers: formattedAnswers
      });

      setResult(res.data);
      if (res.data.passed) {
        showToast(`Quiz passed with ${res.data.score}%! Node completed.`, "success");
        if (onPass) onPass();
      } else {
        showToast(`Score: ${res.data.score}%. Need ${passingScore}% to pass.`, "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to submit quiz.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setAnswers({});
    setActiveIdx(0);
    setShowReview(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 font-mono text-xs text-on-surface-variant gap-2">
        <span className="material-symbols-outlined animate-spin text-primary text-xl">progress_activity</span>
        Fetching quiz questions...
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 font-mono">
        <span className="material-symbols-outlined text-4xl text-on-surface-variant/40">quiz</span>
        <p className="text-sm text-on-surface-variant">No practice questions available for this topic yet.</p>
      </div>
    );
  }

  // Result summary view
  if (result && !showReview) {
    return (
      <div className="space-y-6 max-w-md mx-auto py-6 animate-scale-up">
        <div className={`rounded-2xl p-6 text-center space-y-4 border bg-surface-container ${
          result.passed 
            ? "border-primary/40 text-primary shadow-xl shadow-primary/10" 
            : "border-error/40 text-error shadow-xl shadow-error/10"
        }`}>
          <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
            result.passed ? "bg-primary/20" : "bg-error/20"
          }`}>
            <span className={`material-symbols-outlined text-4xl ${
              result.passed ? "text-primary font-bold" : "text-error"
            }`}>
              {result.passed ? "verified" : "sentiment_very_dissatisfied"}
            </span>
          </div>
          <h3 className={`text-3xl font-extrabold font-mono tracking-tight ${result.passed ? "text-primary" : "text-error"}`}>
            {result.score}%
          </h3>
          <p className="text-sm font-medium text-on-surface leading-relaxed">
            {result.passed 
              ? "Evaluation passed! Your roadmap node status has been updated." 
              : `Required score: ${passingScore}%. Review the material and try again.`}
          </p>
          <div className="text-xs font-mono text-on-surface-variant bg-surface-container-high/60 border border-outline-variant/40 py-2.5 rounded-xl">
            {result.correctCount} of {result.total} Correct &middot; Best Attempt: {result.bestScore}%
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setShowReview(true)}
            className="flex-1 py-3 border border-outline-variant bg-surface-container text-on-surface text-xs font-mono font-semibold rounded-xl hover:bg-surface-variant transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">visibility</span>
            Review Questions
          </button>
          <button
            onClick={handleRetry}
            className="flex-1 py-3 border border-outline-variant bg-surface-container text-on-surface text-xs font-mono font-semibold rounded-xl hover:bg-surface-variant transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">refresh</span>
            Retry Quiz
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[activeIdx];
  const isMultiple = currentQuestion.type === "MULTIPLE_SELECT";
  const isTrueFalse = currentQuestion.type === "TRUE_FALSE";
  const options = isTrueFalse ? ["True", "False"] : (currentQuestion.options || []);
  const currentAnswer = answers[currentQuestion.id];

  const isQuestionAnswered = (qId) => {
    const val = answers[qId];
    if (val === undefined) return false;
    if (Array.isArray(val) && val.length === 0) return false;
    return true;
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 items-stretch h-full w-full">
      {/* Left Sidebar Question Nav */}
      <div className="w-full md:w-48 bg-surface-container-low/50 border border-outline-variant/50 rounded-2xl p-4 shrink-0 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-[10px] font-mono font-bold text-on-surface-variant/60 uppercase tracking-widest">Questions</h4>
            {showReview && (
              <button onClick={() => setShowReview(false)} className="text-[10px] font-mono text-primary hover:underline">
                Summary
              </button>
            )}
          </div>
          <div className="grid grid-cols-5 md:grid-cols-1 gap-2">
            {questions.map((q, idx) => {
              const active = activeIdx === idx;
              const answered = isQuestionAnswered(q.id);
              return (
                <button
                  key={q.id}
                  onClick={() => setActiveIdx(idx)}
                  className={`py-2 px-3 rounded-xl text-xs font-mono text-center md:text-left transition-all border ${
                    active
                      ? "bg-primary text-on-primary border-primary font-semibold shadow-md"
                      : answered
                        ? "bg-primary/10 border-primary/30 text-primary"
                        : "bg-surface-container border-outline-variant/60 text-on-surface-variant hover:border-primary/50"
                  } flex items-center justify-center md:justify-between gap-1.5`}
                >
                  <span className="truncate">Q{idx + 1}</span>
                  {answered && !active && (
                    <span className="hidden md:inline material-symbols-outlined text-[14px] font-bold">check_circle</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-3 bg-primary text-on-primary font-mono text-xs font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-primary/20 active:scale-[0.98]"
        >
          {submitting ? (
            <>
              <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>
              Grading...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[16px]">send</span>
              Submit Test
            </>
          )}
        </button>
      </div>

      {/* Main Question Workspace */}
      <div className="flex-1 flex flex-col justify-between bg-surface-container border border-outline-variant rounded-2xl p-6 space-y-6">
        
        {showReview && (
          <div className="flex items-center justify-between bg-surface-container-high px-4 py-2.5 rounded-xl border border-outline-variant font-mono text-xs text-on-surface">
            <span>Reviewing Submitted Questions</span>
            <button
              onClick={() => setShowReview(false)}
              className="text-primary hover:underline font-semibold flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">assessment</span>
              Back to Score Summary
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start min-h-[220px]">
          {/* Question Text */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="bg-primary/10 text-primary text-[10px] font-mono font-semibold rounded-lg px-2.5 py-1 border border-primary/20 uppercase">
                Question {activeIdx + 1} of {questions.length}
              </span>
              {isMultiple && (
                <span className="bg-secondary/10 text-secondary text-[10px] font-mono font-semibold rounded-lg px-2.5 py-1 border border-secondary/20 uppercase">
                  Multiple Select
                </span>
              )}
            </div>
            
            <h3 className="text-base sm:text-lg font-bold text-on-surface leading-relaxed">
              {currentQuestion.questionText}
            </h3>
            
            <p className="text-[11px] font-mono text-on-surface-variant">
              Worth {currentQuestion.points || 1} point{currentQuestion.points !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Interactive Option Selection */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-mono font-bold text-on-surface-variant/60 uppercase tracking-wider block mb-1">
              {showReview ? "Your Selected Answer" : "Select Answer"}
            </span>
            {options.map((opt, optIdx) => {
              const optionValue = isTrueFalse ? (optIdx === 0) : optIdx;
              const isSelected = isMultiple
                ? (currentAnswer || []).includes(optionValue)
                : currentAnswer === optionValue;

              return (
                <button
                  key={optIdx}
                  onClick={() => handleOptionSelect(currentQuestion.id, optionValue, isMultiple)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-sans transition-all border ${
                    isSelected
                      ? "bg-primary/10 border-primary text-on-surface shadow-md font-semibold"
                      : "bg-surface-container border-outline-variant/60 text-on-surface-variant hover:border-outline"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-${isMultiple ? "md" : "full"} border flex items-center justify-center shrink-0 transition-all ${
                      isSelected ? "border-primary bg-primary text-on-primary" : "border-outline-variant"
                    }`}>
                      {isSelected && (
                        <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                      )}
                    </div>
                    <span>{opt}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Next/Previous Controls with Submit fallback on last question */}
        <div className="border-t border-outline-variant/40 pt-4 flex justify-between items-center text-xs font-mono gap-3">
          <button
            onClick={() => setActiveIdx(prev => Math.max(0, prev - 1))}
            disabled={activeIdx === 0}
            className="px-4 py-2 border border-outline-variant bg-surface-container text-on-surface rounded-xl hover:bg-surface-variant transition-all disabled:opacity-30 flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[16px]">chevron_left</span>
            Previous
          </button>

          <span className="text-on-surface-variant hidden sm:inline">
            {Object.keys(answers).length} of {questions.length} Answered
          </span>

          {activeIdx === questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-5 py-2 bg-primary text-on-primary font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center gap-1.5 shadow-md shadow-primary/20"
            >
              {submitting ? "Grading..." : "Submit Test"}
              <span className="material-symbols-outlined text-[16px]">send</span>
            </button>
          ) : (
            <button
              onClick={() => setActiveIdx(prev => Math.min(questions.length - 1, prev + 1))}
              className="px-4 py-2 bg-primary/10 border border-primary/30 text-primary font-semibold rounded-xl hover:bg-primary/20 transition-all flex items-center gap-1"
            >
              Next
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

