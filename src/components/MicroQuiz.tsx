"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Sparkles,
} from "lucide-react";
import type {
  CuratedRoleId,
  QuizCalibrationSummary,
  RatedSkill,
} from "@/types/career";
import { CURATED_ROLE_BANK } from "@/data/curatedBank";
import { calibrateQuizResults } from "@/lib/calibration";

interface MicroQuizProps {
  roleId: CuratedRoleId;
  selfSkills: RatedSkill[];
  existingCalibration: QuizCalibrationSummary | null;
  onCompleteCalibration: (summary: QuizCalibrationSummary) => void;
  onProceedToAnalysis: (summary: QuizCalibrationSummary) => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function MicroQuiz({
  roleId,
  selfSkills,
  existingCalibration,
  onCompleteCalibration,
  onProceedToAnalysis,
}: MicroQuizProps) {
  const bank = CURATED_ROLE_BANK[roleId];
  const questions = bank.quiz;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>(
    existingCalibration?.answers ?? {}
  );
  const [calibration, setCalibration] = useState<QuizCalibrationSummary | null>(
    existingCalibration
  );

  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);
  const selectedChoice = answers[currentQuestion.id];

  function selectOption(optionIdx: number) {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
  }

  function handleFinishQuiz() {
    const summary = calibrateQuizResults({
      roleId,
      selfSkills,
      answers,
      skipped: false,
    });
    setCalibration(summary);
    onCompleteCalibration(summary);
  }

  function handleSkipQuiz() {
    const summary = calibrateQuizResults({
      roleId,
      selfSkills,
      answers: {},
      skipped: true,
    });
    setCalibration(summary);
    onCompleteCalibration(summary);
    onProceedToAnalysis(summary);
  }

  function handleRetake() {
    setCalibration(null);
    setAnswers({});
    setCurrentIdx(0);
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-soft text-brand-ink border border-brand-border mb-2">
            Hybrid Skill Calibration · {questions.length} Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Let&apos;s check your true baseline for {bank.title}
          </h2>
        </div>
        <span className="font-mono text-xs font-bold text-ink-muted">
          {answeredCount} / {questions.length} answered
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive Quiz Card OR Submitted Review */}
        <div className="lg:col-span-7 bg-surface border border-subtle rounded-2xl p-6 sm:p-7 shadow-xs">
          {!calibration ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-progress-soft text-progress-ink border border-progress-border">
                  Question {currentIdx + 1} of {questions.length} ·{" "}
                  {currentQuestion.skill}
                </span>
                <span className="font-mono text-xs font-bold text-brand-ink">
                  {progressPct}%
                </span>
              </div>

              <div className="h-2 bg-muted rounded-full overflow-hidden mb-5">
                <div
                  className="h-full bg-brand transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-ink leading-snug mb-4">
                {currentQuestion.question}
              </h3>

              {currentQuestion.codeSnippet && (
                <pre className="font-mono text-xs sm:text-[13px] bg-code-bg text-code-ink border border-subtle p-4 rounded-xl overflow-x-auto leading-relaxed mb-4">
                  <code>{currentQuestion.codeSnippet}</code>
                </pre>
              )}

              <div className="space-y-2.5 mb-6">
                {currentQuestion.options.map((opt, idx) => {
                  const isChosen = selectedChoice === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => selectOption(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                        isChosen
                          ? "border-2 border-progress bg-progress-soft/70"
                          : "border-subtle bg-surface hover:border-ink"
                      }`}
                    >
                      <span
                        className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md shrink-0 mt-0.5 ${
                          isChosen
                            ? "bg-progress text-on-progress"
                            : "bg-muted text-ink"
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span
                        className={`text-sm leading-snug ${
                          isChosen ? "font-bold text-ink" : "text-ink-2"
                        }`}
                      >
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-soft">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-surface disabled:opacity-45 text-xs sm:text-sm font-bold text-ink cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleSkipQuiz}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-surface hover:border-ink text-xs sm:text-sm font-bold text-ink-2 cursor-pointer"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Skip Quiz</span>
                  </button>

                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-contrast hover:bg-contrast-hover text-on-contrast text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      <span>Next Question</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinishQuiz}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs sm:text-sm font-extrabold cursor-pointer"
                    >
                      <span>Finish &amp; Calibrate</span>
                      <Sparkles className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Completed Quiz Quick Answer Key */
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold px-3 py-1 rounded-lg bg-progress-soft text-progress-ink border border-progress-border">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {calibration.skipped
                      ? "Quiz Skipped — Using Self-Ratings"
                      : `Scored ${calibration.totalCorrect} / ${calibration.totalQuestions}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-subtle text-xs font-bold text-ink hover:border-ink cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake Quiz</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {questions.map((q, idx) => {
                  const chosen = calibration.answers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm ${
                        calibration.skipped
                          ? "border-subtle bg-canvas"
                          : isCorrect
                          ? "border-progress-border bg-progress-soft/65"
                          : "border-brand-border bg-brand-soft/65"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-bold text-ink mb-1">
                        <span>
                          Q{idx + 1}. {q.skill}
                        </span>
                        {!calibration.skipped && (
                          <span
                            className={`font-mono text-[11px] font-bold ${
                              isCorrect ? "text-progress-ink" : "text-brand-ink"
                            }`}
                          >
                            {isCorrect ? "CORRECT" : "REVIEW NEEDED"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink-2">{q.explanation}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Calibration Card */}
        <div className="lg:col-span-5 bg-gradient-to-b from-surface to-canvas border border-subtle rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-brand-soft text-brand-ink border border-brand-border">
              {calibration ? "Calibration Ready" : "After Question 5 · Calibration"}
            </span>
            <ShieldCheck className="w-4 h-4 text-progress" />
          </div>

          <h3 className="text-lg font-extrabold text-ink">
            Honest Skill Calibration
          </h3>

          {!calibration ? (
            <>
              <p className="text-sm text-ink-2 leading-relaxed">
                Instead of trusting blind self-ratings, Let&apos;s See compares your quiz accuracy against what you claimed in Step 1:
              </p>

              <div className="space-y-2.5">
                {questions.map((q, idx) => {
                  const answered = answers[q.id] !== undefined;
                  const active = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? "border-brand bg-brand-soft text-brand-ink"
                          : answered
                          ? "border-progress-border bg-progress-soft/65 text-progress-ink"
                          : "border-subtle bg-surface text-ink-2"
                      }`}
                    >
                      <span>
                        Q{idx + 1} · {q.skill}
                      </span>
                      <span className="font-mono text-[11px]">
                        {answered ? "ANSWERED" : active ? "CURRENT" : "PENDING"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-brand-soft/75 border border-brand-border rounded-xl p-3.5">
                <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-brand-ink mb-1">
                  Why This Matters
                </div>
                <p className="text-xs text-ink leading-relaxed">
                  Every calibrated skill receives an explicit &ldquo;why&rdquo; note so your roadmap never wastes weeks on syntax you already know or skips foundational gaps.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {calibration.calibratedSkills.map((item) => (
                  <div
                    key={item.skill}
                    className="bg-surface border border-subtle rounded-xl p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <strong className="text-xs sm:text-sm text-ink">
                        {item.skill}
                      </strong>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-brand-soft text-brand-ink border border-brand-border">
                        {item.selfLevel} &rarr; {item.calibratedLevel}
                      </span>
                    </div>
                    <p className="text-xs text-ink-2 leading-snug">
                      {item.why}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-brand-soft/75 border border-brand-border rounded-xl p-3.5">
                <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-brand-ink mb-1">
                  Calibrated &ldquo;Why&rdquo; Reasoning
                </div>
                <p className="text-xs text-ink leading-relaxed">
                  {calibration.overallWhy}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onProceedToAnalysis(calibration)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-progress hover:bg-progress-hover text-on-progress text-sm font-extrabold transition-colors cursor-pointer"
              >
                <span>Analyze Gaps &amp; Build Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
