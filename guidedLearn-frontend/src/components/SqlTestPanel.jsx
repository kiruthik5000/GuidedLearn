import React, { useState, useEffect } from "react";
import api from "../config/api";

export default function SqlTestPanel({ nodeId, nodeCustomId, passingScore, user, showToast, onPass }) {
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
      const res = await api.get(`/api/nodes/${nodeCustomId}/sql-questions`);
      setQuestions(res.data);
      // Pre-fill answers with template or empty string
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

  const handleSubmit = async () => {
    // Check if at least one question is answered (not empty string)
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
      if (res.data.passed) {
        showToast(`SQL Test passed with ${res.data.score}%! Node completed.`, "success");
        if (onPass) onPass();
      } else {
        showToast(`Score: ${res.data.score}%. Need ${passingScore}% to pass. Try again!`, "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Failed to submit SQL answers.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setAnswers(
      questions.reduce((acc, q) => {
        acc[q.id] = "";
        return acc;
      }, {})
    );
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
        <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">database</span>
        <p className="text-base text-on-surface-variant font-medium">No SQL questions available for this topic yet.</p>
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
              ? "Superb! You passed the SQL query evaluation successfully." 
              : `Minimum score needed: ${passingScore}%. Let's review the SQL syntax and try again!`}
          </p>
          <div className="text-xs text-on-surface-variant/80 bg-background/50 border border-outline-variant/30 py-2.5 rounded-lg">
            {result.correctCount} of {result.total} Queries Correct • Best Attempt: {result.bestScore}%
          </div>
        </div>

        <div className="flex gap-4">
          {!result.passed && (
            <button
              onClick={handleRetry}
              className="flex-1 py-3 border border-outline-variant bg-surface-container text-on-surface text-sm font-semibold rounded-lg hover:bg-surface-variant transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              Retry SQL Test
            </button>
          )}
        </div>
      </div>
    );
  }

  // Active question details
  const currentQuestion = questions[activeIdx];
  const currentAnswer = answers[currentQuestion.id] || "";

  // Helper check if question has been answered (i.e. not empty query)
  const isQuestionAnswered = (qId) => {
    const val = answers[qId];
    return val && val.trim() !== "";
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 items-stretch h-full w-full">
      {/* LEFT SIDEBAR: Question Navigation */}
      <div className="w-full md:w-48 bg-surface-container/40 border border-outline-variant/40 rounded-xl p-4 shrink-0 flex flex-col justify-between space-y-4">
        <div>
          <h4 className="text-[10px] font-bold text-on-surface-variant/60 uppercase tracking-widest mb-3">SQL Questions</h4>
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
                  <span className="truncate font-mono">Query Q{idx + 1}</span>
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
              Evaluating...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[16px]">send</span>
              Submit Queries
            </>
          )}
        </button>
      </div>

      {/* MAIN TEST WORKSPACE: Split Question on Left & Textarea on Right */}
      <div className="flex-1 flex flex-col justify-between bg-surface-container-low/40 border border-outline-variant/30 rounded-xl p-5 md:p-6 space-y-6">
        
        {/* Split Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-stretch flex-1">
          
          {/* LEFT SIDE: Question presentation */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="bg-primary/20 text-primary text-[10px] font-bold rounded-md px-2 py-0.5 border border-primary/30">
                  Question {activeIdx + 1} of {questions.length}
                </span>
                <span className="bg-tertiary/20 text-tertiary text-[10px] font-bold rounded-md px-2 py-0.5 border border-tertiary/30">
                  SQL Query
                </span>
              </div>
              
              <h3 className="text-base md:text-lg font-bold text-on-surface leading-relaxed whitespace-pre-wrap">
                {currentQuestion.questionText}
              </h3>
            </div>
            
            <p className="text-[10px] text-on-surface-variant/60">
              Worth {currentQuestion.points || 1} point{currentQuestion.points !== 1 ? "s" : ""}
            </p>
          </div>

          {/* RIGHT SIDE: Interactive SQL Editor Textarea */}
          <div className="flex flex-col h-full min-h-[220px]">
            <span className="text-[10px] font-bold text-on-surface-variant/50 uppercase tracking-widest block mb-2">Write SQL Query</span>
            <div className="flex-1 relative">
              <textarea
                value={currentAnswer}
                onChange={(e) => handleQueryChange(currentQuestion.id, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, currentQuestion.id)}
                placeholder="-- Write your SQL query here&#10;SELECT * FROM table_name;"
                className="w-full h-full min-h-[200px] md:min-h-full bg-surface-container border border-outline-variant/60 hover:border-outline rounded-xl p-4 text-sm text-secondary font-mono leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all shadow-inner"
                style={{ fontFeatureSettings: "'tnum'" }}
              />
            </div>
          </div>
        </div>

        {/* Footer controls: Back / Next */}
        <div className="border-t border-outline-variant/40 pt-4 flex justify-between items-center shrink-0">
          <button
            onClick={() => setActiveIdx(prev => Math.max(0, prev - 1))}
            disabled={activeIdx === 0}
            className="px-4 py-2 border border-outline-variant bg-surface text-on-surface text-xs font-semibold rounded-lg hover:bg-surface-variant transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">chevron_left</span>
            Previous
          </button>

          <span className="text-xs text-on-surface-variant">
            {Object.values(answers).filter(val => val && val.trim() !== "").length} of {questions.length} Answered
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
