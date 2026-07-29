import React, { useState, useEffect } from "react";
import api from "../config/api";

export default function QuizPanel({ nodeId, nodeCustomId, passingScore, user, showToast, onPass }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    fetchQuestions();
  }, [nodeCustomId]);

  const fetchQuestions = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setActiveIdx(0);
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
        showToast(`Score: ${res.data.score}%. Need ${passingScore}% to pass. Try again!`, "error");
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
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">quiz</span>
        <p className="text-base text-on-surface-variant font-medium">No practice questions available for this topic yet.</p>
      </div>
    );
  }

  // Result view
  if (result) {
    return (
      <div className="space-y-6 max-w-md mx-auto py-6 animate-scale-up">
        <div className={`rounded-2xl p-6 text-center space-y-4 border ${
          result.passed 
            ? "bg-secondary/10 border-secondary/20 shadow-lg shadow-secondary/5" 
            : "bg-error/10 border-error/20 shadow-lg shadow-error/5"
        }`}>
          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
            result.passed ? "bg-secondary/20" : "bg-error/20"
          }`}>
            <span className={`material-symbols-outlined text-5xl ${
              result.passed ? "text-secondary font-bold" : "text-error"
            }`}>
              {result.passed ? "verified" : "sentiment_very_dissatisfied"}
            </span>
          </div>
          <h3 className={`text-3xl font-extrabold tracking-tight ${result.passed ? "text-secondary" : "text-error"}`}>
            {result.score}%
          </h3>
          <p className="text-sm font-medium text-on-surface leading-relaxed">
            {result.passed 
              ? "Awesome work! You passed the topic assessment successfully." 
              : `Minimum score needed: ${passingScore}%. Let's review the topics and try again!`}
          </p>
          <div className="text-xs text-on-surface-variant/80 bg-background/50 border border-outline-variant/30 py-2.5 rounded-lg">
            {result.correctCount} of {result.total} Questions Correct • Best Attempt: {result.bestScore}%
          </div>
        </div>

        <div className="flex gap-4">
          {!result.passed && (
            <button
              onClick={handleRetry}
              className="flex-1 py-3 border border-outline-variant bg-surface-container text-on-surface text-sm font-semibold rounded-lg hover:bg-surface-variant transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              Retry Quiz
            </button>
          )}
        </div>
      </div>
    );
  }

  // Active question details
  const currentQuestion = questions[activeIdx];
  const isMultiple = currentQuestion.type === "MULTIPLE_SELECT";
  const isTrueFalse = currentQuestion.type === "TRUE_FALSE";
  const options = isTrueFalse ? ["True", "False"] : (currentQuestion.options || []);
  const currentAnswer = answers[currentQuestion.id];

  // Helper check if question has been answered
  const isQuestionAnswered = (qId) => {
    const val = answers[qId];
    if (val === undefined) return false;
    if (Array.isArray(val) && val.length === 0) return false;
    return true;
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 items-stretch h-full w-full">
      {/* LEFT SIDEBAR: Question Navigation */}
      <div className="w-full md:w-48 bg-surface-container/40 border border-outline-variant/40 rounded-xl p-4 shrink-0 flex flex-col justify-between space-y-4">
        <div>
          <h4 className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-widest mb-3">Questions</h4>
          {/* Responsive Layout: Grid on small screens, vertical list on md+ */}
          <div className="grid grid-cols-5 md:grid-cols-1 gap-2">
            {questions.map((q, idx) => {
              const active = activeIdx === idx;
              const answered = isQuestionAnswered(q.id);
              return (
                <button
                  key={q.id}
                  onClick={() => setActiveIdx(idx)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold text-center md:text-left transition-all border ${
                    active
                      ? "bg-primary text-on-primary border-primary"
                      : answered
                        ? "bg-secondary/15 border-secondary/30 text-secondary"
                        : "bg-surface border-outline-variant/50 text-on-surface-variant hover:border-outline"
                  } flex items-center justify-center md:justify-between gap-1.5`}
                >
                  <span className="truncate">Q{idx + 1}</span>
                  {answered && !active && (
                    <span className="hidden md:inline material-symbols-outlined text-[12px] font-bold">check_circle</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit action block */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full py-2.5 bg-primary text-on-primary font-bold rounded-lg hover:bg-primary/95 transition-all text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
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

      {/* MAIN TEST WORKSPACE: Split Question & Options */}
      <div className="flex-1 flex flex-col justify-between bg-surface-container-low/40 border border-outline-variant/30 rounded-xl p-5 md:p-6 space-y-6">
        
        {/* Split Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start min-h-[220px]">
          
          {/* LEFT SIDE: Question presentation */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="bg-primary/20 text-primary text-[10px] font-bold rounded-md px-2 py-0.5 border border-primary/30">
                Question {activeIdx + 1} of {questions.length}
              </span>
              {isMultiple && (
                <span className="bg-tertiary/20 text-tertiary text-[10px] font-bold rounded-md px-2 py-0.5 border border-tertiary/30">
                  Multiple Select
                </span>
              )}
            </div>
            
            <h3 className="text-base md:text-lg font-bold text-on-surface leading-relaxed">
              {currentQuestion.questionText}
            </h3>
            
            <p className="text-[10px] text-on-surface-variant/60">
              Worth {currentQuestion.points || 1} point{currentQuestion.points !== 1 ? "s" : ""}
            </p>
          </div>

          {/* RIGHT SIDE: Interactive options selection */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-widest block mb-1">Select Answer</span>
            {options.map((opt, optIdx) => {
              const optionValue = isTrueFalse ? (optIdx === 0) : optIdx;
              const isSelected = isMultiple
                ? (currentAnswer || []).includes(optionValue)
                : currentAnswer === optionValue;

              return (
                <button
                  key={optIdx}
                  onClick={() => handleOptionSelect(currentQuestion.id, optionValue, isMultiple)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all border ${
                    isSelected
                      ? "bg-primary/15 border-primary/45 text-on-surface shadow-md"
                      : "bg-surface border-outline-variant/50 text-on-surface-variant hover:border-outline"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-4.5 h-4.5 rounded-${isMultiple ? "md" : "full"} border-2 flex items-center justify-center shrink-0 transition-all ${
                      isSelected ? "border-primary bg-primary" : "border-outline"
                    }`}>
                      {isSelected && (
                        <span className="material-symbols-outlined text-[14px] text-on-primary font-bold">check</span>
                      )}
                    </div>
                    <span className="font-medium">{opt}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer controls: Back / Next */}
        <div className="border-t border-outline-variant/40 pt-4 flex justify-between items-center">
          <button
            onClick={() => setActiveIdx(prev => Math.max(0, prev - 1))}
            disabled={activeIdx === 0}
            className="px-4 py-2 border border-outline-variant bg-surface text-on-surface text-xs font-semibold rounded-lg hover:bg-surface-variant transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">chevron_left</span>
            Previous
          </button>

          <span className="text-xs text-on-surface-variant">
            {Object.keys(answers).length} of {questions.length} Answered
          </span>

          <button
            onClick={() => setActiveIdx(prev => Math.min(questions.length - 1, prev + 1))}
            disabled={activeIdx === questions.length - 1}
            className="px-4 py-2 bg-surface-variant border border-outline-variant text-on-surface text-xs font-semibold rounded-lg hover:bg-surface hover:border-outline transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            Next
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

      </div>
    </div>
  );
}
