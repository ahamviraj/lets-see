"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Compass, RefreshCw, Sparkles } from "lucide-react";
import type { ExploreResponse, ExploreRoleRecommendation } from "@/types/career";

interface CareerExplorerProps {
  loading: boolean;
  data: ExploreResponse | null;
  error: string | null;
  hoursPerWeek: number;
  onRetry: () => void;
  onSelectRole: (recommendation: ExploreRoleRecommendation) => void;
}

const LOADING_PHASES = [
  "Scanning your degree, interests, and current skills...",
  "Evaluating career paths against your weekly time budget...",
  "Generating personalized 'why this fits' explanations...",
];

export function CareerExplorer({
  loading,
  data,
  error,
  hoursPerWeek,
  onRetry,
  onSelectRole,
}: CareerExplorerProps) {
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % LOADING_PHASES.length);
    }, 1400);
    return () => clearInterval(timer);
  }, [loading]);

  if (loading) {
    return (
      <section className="space-y-5">
        <div className="bg-surface border border-subtle rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand flex items-center justify-center animate-pulse">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-[11px] font-bold uppercase text-brand-ink">
                AI Career Explorer · Running
              </div>
              <div className="text-sm font-bold text-ink">
                {LOADING_PHASES[phaseIdx]}
              </div>
            </div>
          </div>
          <span className="font-mono text-xs text-ink-muted hidden sm:inline">
            Structured JSON
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="bg-surface border border-subtle rounded-2xl p-6 space-y-4 animate-pulse"
            >
              <div className="flex justify-between items-center">
                <div className="h-5 w-24 bg-muted rounded-md" />
                <div className="h-6 w-16 bg-progress-soft rounded-md" />
              </div>
              <div className="h-7 w-44 bg-muted rounded-lg" />
              <div className="h-10 w-full bg-canvas rounded-lg" />
              <div className="h-24 w-full bg-brand-soft rounded-xl" />
              <div className="h-10 w-full bg-muted rounded-xl" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="bg-surface border border-danger-border rounded-2xl p-6 text-center space-y-3">
        <p className="text-sm font-bold text-danger-ink">
          {error || "Could not load career recommendations."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-contrast text-on-contrast text-xs font-bold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-progress-soft text-progress-ink border border-progress-border mb-2">
            <Sparkles className="w-3 h-3" />
            Career Discovery · &ldquo;Not Sure&rdquo; Mode
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            {data.roles.length} Career Paths Ranked for Your Profile
          </h2>
          <p className="text-sm sm:text-base text-ink-2 mt-1">
            Every recommendation explains <strong>why</strong> it fits your background, strengths, and {hoursPerWeek} hrs/week pace.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-surface border border-subtle text-ink-2">
            {data.source === "fallback"
              ? "RULE-BASED FALLBACK"
              : data.source === "cache"
              ? `CACHED · ${data.modelUsed ?? "GEMINI"}`
              : (data.modelUsed ?? "GEMINI").toUpperCase()}
          </span>
          <button
            type="button"
            onClick={onRetry}
            title="Regenerate career matches"
            className="p-2 rounded-xl border border-subtle bg-surface hover:border-ink text-ink-2 hover:text-ink cursor-pointer"
            aria-label="Regenerate career matches"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {data.roles.map((rec, idx) => {
          const isTop = idx === 0;
          const rankBadge =
            idx === 0
              ? {
                  label: "#1 TOP MATCH",
                  cls: "bg-brand-soft text-brand-ink border-brand-border",
                }
              : idx === 1
              ? {
                  label: "#2 STRONG FIT",
                  cls: "bg-progress-soft text-progress-ink border-progress-border",
                }
              : {
                  label: "#3 EXPLORE",
                  cls: "bg-muted text-ink border-subtle",
                };

          const buttonLabel =
            rec.roleId === "custom"
              ? "Choose Role & Build Plan"
              : "Choose Role & Start Quiz";

          return (
            <div
              key={`${rec.title}-${idx}`}
              className={`rounded-2xl p-6 flex flex-col justify-between transition-shadow ${
                isTop
                  ? "border-2 border-brand bg-gradient-to-b from-brand-soft/60 via-surface to-surface shadow-sm"
                  : "border border-subtle bg-surface shadow-xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span
                    className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-md border ${rankBadge.cls}`}
                  >
                    {rankBadge.label}
                  </span>
                  <span className="font-mono text-xl font-extrabold text-progress-ink">
                    {rec.fitScore}% fit
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-ink mb-1.5">
                  {rec.title}
                </h3>
                <p className="text-sm text-ink-2 mb-4 leading-snug">
                  {rec.tagline}
                </p>

                <div className="bg-brand-soft/75 border border-brand-border rounded-xl p-3.5 mb-4">
                  <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-brand-ink mb-1">
                    Why This Fits You
                  </div>
                  <p className="text-xs sm:text-sm text-ink leading-relaxed">
                    {rec.why}
                  </p>
                </div>

                <div className="mb-4">
                  <div className="text-xs font-bold text-ink mb-1.5">
                    Core Skills You&apos;ll Build
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.coreSkills.map((skill) => (
                      <span
                        key={skill}
                        className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-muted text-ink border border-subtle"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-xs text-ink-2 bg-canvas border border-subtle rounded-xl p-3 mb-5">
                  <span className="font-bold text-ink">
                    Tomorrow&apos;s starter:{" "}
                  </span>
                  {rec.starterAction}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectRole(rec)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-extrabold transition-colors cursor-pointer ${
                  isTop
                    ? "bg-brand hover:bg-brand-hover text-on-brand"
                    : idx === 1
                    ? "bg-contrast hover:bg-contrast-hover text-on-contrast"
                    : "bg-surface hover:bg-canvas text-ink border border-subtle"
                }`}
              >
                <span>{buttonLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
