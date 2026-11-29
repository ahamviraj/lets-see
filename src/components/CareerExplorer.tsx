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
        <div className="bg-white border border-[#E5DFD3] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center animate-pulse">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-[11px] font-bold uppercase text-[#D97706]">
                AI Career Explorer · Running
              </div>
              <div className="text-sm font-bold text-[#111827]">
                {LOADING_PHASES[phaseIdx]}
              </div>
            </div>
          </div>
          <span className="font-mono text-xs text-[#6B7280] hidden sm:inline">
            Structured JSON
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E5DFD3] rounded-2xl p-6 space-y-4 animate-pulse"
            >
              <div className="flex justify-between items-center">
                <div className="h-5 w-24 bg-[#F3EFE6] rounded-md" />
                <div className="h-6 w-16 bg-[#CCFBF1] rounded-md" />
              </div>
              <div className="h-7 w-44 bg-[#F3EFE6] rounded-lg" />
              <div className="h-10 w-full bg-[#FAF8F5] rounded-lg" />
              <div className="h-24 w-full bg-[#FFFBEB] rounded-xl" />
              <div className="h-10 w-full bg-[#F3EFE6] rounded-xl" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="bg-white border border-[#FECACA] rounded-2xl p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#B91C1C]">
          {error || "Could not load career recommendations."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111827] text-white text-xs font-bold cursor-pointer"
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
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] mb-2">
            <Sparkles className="w-3 h-3" />
            Career Discovery · &ldquo;Not Sure&rdquo; Mode
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827]">
            {data.roles.length} Career Paths Ranked for Your Profile
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] mt-1">
            Every recommendation explains <strong>why</strong> it fits your background, strengths, and {hoursPerWeek} hrs/week pace.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-[#E5DFD3] text-[#4B5563]">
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
            className="p-2 rounded-xl border border-[#E5DFD3] bg-white hover:border-[#111827] text-[#4B5563] hover:text-[#111827] cursor-pointer"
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
              ? { label: "#1 TOP MATCH", cls: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]" }
              : idx === 1
              ? { label: "#2 STRONG FIT", cls: "bg-[#CCFBF1] text-[#0F766E] border-[#99F6E4]" }
              : { label: "#3 EXPLORE", cls: "bg-[#F3F4F6] text-[#111827] border-[#E5E7EB]" };

          const buttonLabel =
            rec.roleId === "custom"
              ? "Choose Role & Build Plan"
              : "Choose Role & Start Quiz";

          return (
            <div
              key={`${rec.title}-${idx}`}
              className={`rounded-2xl p-6 flex flex-col justify-between transition-shadow ${
                isTop
                  ? "border-2 border-[#D97706] bg-gradient-to-b from-[#FFFBEB] via-white to-white shadow-sm"
                  : "border border-[#E5DFD3] bg-white shadow-xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <span
                    className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-md border ${rankBadge.cls}`}
                  >
                    {rankBadge.label}
                  </span>
                  <span className="font-mono text-xl font-extrabold text-[#0F766E]">
                    {rec.fitScore}% fit
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-[#111827] mb-1.5">
                  {rec.title}
                </h3>
                <p className="text-sm text-[#4B5563] mb-4 leading-snug">
                  {rec.tagline}
                </p>

                <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-3.5 mb-4">
                  <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#D97706] mb-1">
                    Why This Fits You
                  </div>
                  <p className="text-xs sm:text-sm text-[#78350F] leading-relaxed">
                    {rec.why}
                  </p>
                </div>

                <div className="mb-4">
                  <div className="text-xs font-bold text-[#111827] mb-1.5">
                    Core Skills You&apos;ll Build
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.coreSkills.map((skill) => (
                      <span
                        key={skill}
                        className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F3F4F6] text-[#111827] border border-[#E5E7EB]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-xs text-[#4B5563] bg-[#FAF8F5] border border-[#E5DFD3] rounded-xl p-3 mb-5">
                  <span className="font-bold text-[#111827]">Tomorrow&apos;s starter: </span>
                  {rec.starterAction}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectRole(rec)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-extrabold transition-colors cursor-pointer ${
                  isTop
                    ? "bg-[#D97706] hover:bg-[#B45309] text-white"
                    : idx === 1
                    ? "bg-[#111827] hover:bg-[#1F2937] text-white"
                    : "bg-white hover:bg-[#FAF8F5] text-[#111827] border border-[#E5DFD3]"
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
