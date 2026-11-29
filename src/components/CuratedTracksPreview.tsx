"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FolderGit2,
  Sparkles,
} from "lucide-react";
import type { CuratedRoleId } from "@/types/career";
import { CURATED_ROLE_BANK } from "@/data/curatedBank";
import { CURATED_ROLES } from "@/data/roles";

interface CuratedTracksPreviewProps {
  onStartRole: (roleId: CuratedRoleId) => void;
  onStartNotSure: () => void;
}

const ROLE_IDS: CuratedRoleId[] = [
  "ai-ml-engineer",
  "full-stack-developer",
  "data-scientist-analyst",
];

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function CuratedTracksPreview({
  onStartRole,
  onStartNotSure,
}: CuratedTracksPreviewProps) {
  const [activeRole, setActiveRole] = useState<CuratedRoleId>("ai-ml-engineer");
  const [selectedAnswers, setSelectedAnswers] = useState<
    Partial<Record<CuratedRoleId, number>>
  >({});

  const bank = CURATED_ROLE_BANK[activeRole];
  const meta = CURATED_ROLES[activeRole];
  const sampleQ = bank.quiz[0];
  const pickedOption = selectedAnswers[activeRole];
  const hasAnswered = pickedOption !== undefined;
  const isCorrect = pickedOption === sampleQ.correctIndex;

  return (
    <section
      id="tracks"
      className="bg-surface border-t border-subtle py-16 sm:py-20 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-progress-soft text-progress-ink border border-progress-border">
              Interactive Track Sampler
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
              Test one diagnostic check before you even begin.
            </h2>
            <p className="text-base text-ink-2">
              Switch between our 3 curated tracks, inspect real skills &amp; starter projects, and try Q1 from the live calibration quiz.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartNotSure}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-progress bg-progress-soft/55 hover:bg-progress-soft text-progress-ink text-xs sm:text-sm font-extrabold transition-colors cursor-pointer self-start md:self-auto"
          >
            <Compass className="w-4 h-4" />
            <span>Undecided? Try AI Explorer</span>
          </button>
        </div>

        {/* Role Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Curated career tracks"
          className="flex flex-wrap gap-2"
        >
          {ROLE_IDS.map((roleId) => {
            const roleMeta = CURATED_ROLES[roleId];
            const selected = roleId === activeRole;
            return (
              <button
                key={roleId}
                role="tab"
                aria-selected={selected}
                type="button"
                onClick={() => setActiveRole(roleId)}
                className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  selected
                    ? "bg-brand text-on-brand border-brand shadow-xs"
                    : "bg-canvas text-ink-2 border-subtle hover:border-ink hover:text-ink"
                }`}
              >
                {roleMeta.title}
              </button>
            );
          })}
        </div>

        {/* Split Track Blueprint + Interactive Live Q1 Sampler */}
        <div
          key={activeRole}
          className="animate-fade-up grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left: Curated Role Overview & Starter Project */}
          <div className="lg:col-span-5 bg-canvas border border-subtle rounded-3xl p-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-mono text-[10.5px] font-bold uppercase px-2.5 py-0.5 rounded bg-brand-soft text-brand-ink border border-brand-border">
                  {bank.skills.length} Skills · {bank.quiz.length}-Q Check
                </span>
                <span className="font-mono text-[10.5px] font-bold uppercase px-2.5 py-0.5 rounded bg-progress-soft text-progress-ink border border-progress-border">
                  {bank.projects.length} Portfolio Projects
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-ink">{meta.title}</h3>
              <p className="text-sm text-ink-2 mt-1 leading-snug">
                {meta.tagline}
              </p>
            </div>

            <div>
              <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink-muted mb-2">
                Core Competency Matrix Preview
              </div>
              <div className="space-y-2">
                {bank.skills.slice(0, 5).map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface border border-subtle text-xs"
                  >
                    <span className="font-bold text-ink">{s.name}</span>
                    <span className="font-mono text-[10.5px] font-bold text-progress-ink">
                      {s.targetLevel}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-surface border border-subtle p-4 space-y-1.5">
              <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-brand-ink flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5" />
                <span>Sample {bank.projects[0].level} Project</span>
              </div>
              <div className="text-sm font-extrabold text-ink">
                {bank.projects[0].title}
              </div>
              <p className="text-xs text-ink-2 leading-snug">
                {bank.projects[0].summary}
              </p>
            </div>
          </div>

          {/* Right: Interactive Live MCQ Sampler */}
          <div className="lg:col-span-7 bg-canvas border-2 border-subtle rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-brand-soft text-brand-ink border border-brand-border inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand" />
                Sample Question 1 of {bank.quiz.length} · {sampleQ.skill}
              </span>
              <span className="font-mono text-[11px] font-bold text-ink-muted">
                LIVE PREVIEW
              </span>
            </div>

            <h4 className="text-base sm:text-lg font-extrabold text-ink leading-snug">
              {sampleQ.question}
            </h4>

            {sampleQ.codeSnippet && (
              <pre className="font-mono text-xs bg-code-bg text-code-ink border border-subtle p-3.5 rounded-xl overflow-x-auto leading-relaxed">
                <code>{sampleQ.codeSnippet}</code>
              </pre>
            )}

            <div className="space-y-2">
              {sampleQ.options.map((opt, idx) => {
                const chosen = pickedOption === idx;
                const rightOption = idx === sampleQ.correctIndex;

                let btnStyle =
                  "border-subtle bg-surface hover:border-ink text-ink-2";
                let badgeStyle = "bg-muted text-ink";

                if (hasAnswered) {
                  if (rightOption) {
                    btnStyle =
                      "border-2 border-progress bg-progress-soft/75 text-ink";
                    badgeStyle = "bg-progress text-on-progress";
                  } else if (chosen && !rightOption) {
                    btnStyle =
                      "border-2 border-brand bg-brand-soft/80 text-ink";
                    badgeStyle = "bg-brand text-on-brand";
                  } else {
                    btnStyle = "border-subtle bg-surface opacity-70 text-ink-2";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setSelectedAnswers((prev) => ({
                        ...prev,
                        [activeRole]: idx,
                      }))
                    }
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${btnStyle}`}
                  >
                    <span
                      className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md shrink-0 mt-0.5 ${badgeStyle}`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-xs sm:text-sm font-medium leading-snug">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasAnswered ? (
              <div
                className={`animate-fade-up rounded-2xl border p-4 space-y-2 ${
                  isCorrect
                    ? "bg-progress-soft/75 border-progress-border"
                    : "bg-brand-soft/75 border-brand-border"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-bold uppercase flex items-center gap-1.5 ${
                      isCorrect ? "text-progress-ink" : "text-brand-ink"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isCorrect
                      ? "Calibrated Match · Spot On"
                      : "Gap Detected · Roadmap Will Prioritize This"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-ink leading-relaxed">
                  <strong>Why:</strong> {sampleQ.explanation}{" "}
                  {!isCorrect &&
                    "In the full 5-Q check, Let's See uses misses like this to calibrate your true level instead of trusting blind self-ratings."}
                </p>
              </div>
            ) : (
              <p className="text-xs text-ink-muted italic">
                Pick an answer above to preview instant calibration reasoning.
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-soft">
              <span className="text-xs text-ink-2">
                Ready for all {bank.quiz.length} questions + your custom roadmap?
              </span>
              <button
                type="button"
                onClick={() => onStartRole(activeRole)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                <span>Start {meta.shortTitle} Calibration</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
