"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Sparkles,
  Target,
} from "lucide-react";
import type { CareerPlanResponse } from "@/types/career";

interface SkillGapViewProps {
  loading: boolean;
  plan: CareerPlanResponse | null;
  error: string | null;
  liveReadinessPct: number;
  onRetry: () => void;
  onJumpToRoadmap: () => void;
}

const PLAN_LOADING_PHASES = [
  "Calibrating self-ratings against diagnostic performance...",
  "Computing role readiness & priority skill gaps...",
  "Building your time-budgeted weekly roadmap & projects...",
];

export function SkillGapView({
  loading,
  plan,
  error,
  liveReadinessPct,
  onRetry,
  onJumpToRoadmap,
}: SkillGapViewProps) {
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % PLAN_LOADING_PHASES.length);
    }, 1500);
    return () => clearInterval(timer);
  }, [loading]);

  if (loading) {
    return (
      <section className="space-y-5">
        <div className="bg-white border border-[#E5DFD3] rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center animate-pulse">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-[11px] font-bold uppercase text-[#0F766E]">
                AI Skill Gap &amp; Roadmap Engine · Running
              </div>
              <div className="text-sm font-bold text-[#111827]">
                {PLAN_LOADING_PHASES[phaseIdx]}
              </div>
            </div>
          </div>
          <span className="font-mono text-xs text-[#6B7280] hidden sm:inline">
            POST /api/plan
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 h-44 bg-white border border-[#E5DFD3] rounded-2xl p-6 animate-pulse" />
          <div className="lg:col-span-7 h-44 bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-6 animate-pulse" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-56 bg-white border border-[#E5DFD3] rounded-2xl p-5 animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (error || !plan) {
    return (
      <section className="bg-white border border-[#FECACA] rounded-2xl p-6 text-center space-y-3">
        <p className="text-sm font-bold text-[#B91C1C]">
          {error || "Could not generate skill gap analysis."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111827] text-white text-xs font-bold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Plan Generation</span>
        </button>
      </section>
    );
  }

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (Math.min(100, Math.max(0, liveReadinessPct)) / 100) * circumference;

  return (
    <section className="space-y-5">
      {/* Custom Role Transparency Banner */}
      {plan.isCustomRole && (
        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <span className="font-mono text-[11px] font-bold uppercase text-[#B45309]">
                AI-generated plan, not from our curated bank
              </span>
              <p className="text-xs sm:text-sm text-[#78350F] mt-0.5">
                Custom roles skip the curated MCQ bank transparently and base readiness on your self-rated profile + AI role modeling.
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-[#FDE68A] text-[#B45309] shrink-0 self-start sm:self-auto">
            CUSTOM ROLE
          </span>
        </div>
      )}

      {/* Top Summary Row: Readiness Gauge + Start Tomorrow Morning */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Readiness Gauge */}
        <div className="lg:col-span-5 bg-white border border-[#E5DFD3] rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="relative w-28 h-28 shrink-0">
              <svg viewBox="0 0 120 120" className="w-28 h-28">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#F3EFE6"
                  strokeWidth="12"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-extrabold text-[#111827]">
                  {liveReadinessPct}%
                </span>
                <span className="font-mono text-[10px] font-bold text-[#6B7280]">
                  READY
                </span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E]">
                  02 · What do I need?
                </span>
                <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E5DFD3] text-[#4B5563]">
                  {plan.source === "fallback"
                    ? "FALLBACK"
                    : plan.source === "cache"
                    ? "CACHED"
                    : (plan.modelUsed ?? "GEMINI").toUpperCase()}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#111827] leading-snug">
                {plan.readinessHeadline}
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                {plan.readinessSummary}
              </p>
            </div>
          </div>

          <div className="bg-[#FAF8F5] border border-[#E5DFD3] rounded-xl p-3">
            <div className="font-mono text-[10.5px] font-bold uppercase text-[#0F766E] mb-0.5">
              Diagnosis &ldquo;Why&rdquo;
            </div>
            <p className="text-xs text-[#374151] leading-relaxed">{plan.why}</p>
          </div>
        </div>

        {/* Start Tomorrow Morning Action */}
        <div className="lg:col-span-7 bg-gradient-to-br from-white to-[#FFFBEB] border-2 border-[#D97706] rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] inline-flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                Start Tomorrow Morning · {plan.tomorrowAction.estimatedMinutes} Min
              </span>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4B5563] hover:text-[#111827] cursor-pointer"
                title="Regenerate analysis"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            <h3 className="text-xl sm:text-2xl font-extrabold text-[#111827] mb-2">
              {plan.tomorrowAction.title}
            </h3>
            <p className="text-sm text-[#374151] leading-relaxed">
              {plan.tomorrowAction.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#FDE68A]/70">
            <a
              href={plan.tomorrowAction.resourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1.5"
            >
              <span>{plan.tomorrowAction.resourceLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={onJumpToRoadmap}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
            >
              <span>Jump to Roadmap</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Skill Matrix Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Skills You Have */}
        <div className="bg-white border border-[#E5DFD3] border-t-4 border-t-[#0F766E] rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#111827] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
              <span>Skills You Have</span>
            </h3>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E]">
              {plan.skillsHave.length}
            </span>
          </div>

          {plan.skillsHave.length === 0 ? (
            <p className="text-xs text-[#6B7280] italic">
              Starting fresh — your roadmap builds core foundations from Week 1.
            </p>
          ) : (
            <div className="space-y-2.5">
              {plan.skillsHave.map((s) => (
                <div
                  key={s.name}
                  className="p-3 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#111827]">
                      {s.name}
                    </span>
                    <span className="font-mono text-[10.5px] font-bold text-[#0F766E]">
                      {s.level}
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5563] mt-1 leading-snug">
                    {s.why}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Partial / Needs Depth */}
        <div className="bg-white border border-[#E5DFD3] border-t-4 border-t-[#D97706] rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#111827]">
              Partial / Needs Depth
            </h3>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#B45309]">
              {plan.skillsPartial.length}
            </span>
          </div>

          {plan.skillsPartial.length === 0 ? (
            <p className="text-xs text-[#6B7280] italic">
              No partial bridges flagged — moving directly to core missing skills.
            </p>
          ) : (
            <div className="space-y-2.5">
              {plan.skillsPartial.map((s) => (
                <div
                  key={s.name}
                  className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-[#111827]">
                      {s.name}
                    </span>
                    <span className="font-mono text-[10.5px] font-bold text-[#B45309]">
                      Target: {s.targetLevel}
                    </span>
                  </div>
                  <p className="text-xs text-[#78350F] mt-1 leading-snug">
                    {s.why}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Missing Priority Gaps */}
        <div className="bg-white border border-[#E5DFD3] border-t-4 border-t-[#111827] rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#111827]">
              Missing Priority Gaps
            </h3>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C]">
              {plan.skillsMissing.length} GAPS
            </span>
          </div>

          <div className="space-y-2.5">
            {plan.skillsMissing.map((s) => (
              <div
                key={s.name}
                className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5DFD3]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[#111827]">
                    #{s.priorityRank} {s.name}
                  </span>
                  <span className="font-mono text-[10.5px] font-bold text-[#4B5563]">
                    {s.targetLevel}
                  </span>
                </div>
                <p className="text-xs text-[#4B5563] mt-1 leading-snug">
                  {s.why}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
