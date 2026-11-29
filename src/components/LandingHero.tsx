"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Sparkles, Zap, BrainCircuit, TrendingUp } from "lucide-react";
import type { DemoPersona } from "@/types/career";
import { DEMO_PERSONAS } from "@/data/roles";

interface LandingHeroProps {
  onStartPlan: () => void;
  onLoadPersona: (persona: DemoPersona) => void;
}

const CURATED_ROLES = [
  { label: "AI / ML Engineer", icon: BrainCircuit, color: "text-[#D97706] bg-[#FEF3C7]" },
  { label: "Full Stack Dev", icon: Zap, color: "text-[#0F766E] bg-[#CCFBF1]" },
  { label: "Data Scientist", icon: TrendingUp, color: "text-[#7C3AED] bg-[#EDE9FE]" },
];

// Static preview card — visual representation of the app UI
function ReadinessRing({ pct }: { pct: number }) {
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const filled = (pct / 100) * circumference;

  return (
    <svg width="96" height="96" viewBox="0 0 96 96" className="shrink-0">
      <circle cx="48" cy="48" r={r} fill="none" stroke="#E5DFD3" strokeWidth="8" />
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        stroke="#0F766E"
        strokeWidth="8"
        strokeDasharray={`${filled} ${circumference - filled}`}
        strokeDashoffset={circumference / 4}
        strokeLinecap="round"
      />
      <text x="48" y="45" textAnchor="middle" className="font-mono font-bold" fill="#111827" fontSize="15" fontWeight="800">
        {pct}%
      </text>
      <text x="48" y="60" textAnchor="middle" fill="#6B7280" fontSize="9">
        Ready
      </text>
    </svg>
  );
}

export function LandingHero({ onStartPlan, onLoadPersona }: LandingHeroProps) {
  const [personaOpen, setPersonaOpen] = useState(false);

  return (
    <section className="relative overflow-hidden bg-[#FAF8F5]">
      {/* Warm background gradient blob */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-[#FEF3C7]/60 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 -left-20 w-[320px] h-[320px] rounded-full bg-[#CCFBF1]/40 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* ── Left: Editorial Copy ── */}
          <div className="flex flex-col gap-7">
            {/* Hackathon badge */}
            <div className="inline-flex w-fit items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#D97706]/40 bg-[#FFFBEB] text-xs font-bold text-[#92400E]">
              <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
              UnsaidTalks Hackathon · Powered by Gemini
            </div>

            {/* Headline */}
            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.1] tracking-tight text-[#111827]">
                Stop guessing.{" "}
                <span className="text-[#D97706]">See where you stand</span> —
                and what to do next.
              </h1>
              <p className="mt-5 text-lg sm:text-xl text-[#4B5563] leading-relaxed max-w-lg">
                An honest, AI-powered career calibration tool. 5 questions, a
                real skill gap, a time-budgeted roadmap — zero fluff.
              </p>
            </div>

            {/* Curated role badges */}
            <div className="flex flex-wrap gap-2">
              {CURATED_ROLES.map(({ label, icon: Icon, color }) => (
                <span
                  key={label}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${color}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F3F4F6] text-[#374151]">
                + Custom Role
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartPlan}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-base transition-colors shadow-sm cursor-pointer"
              >
                Start My Plan
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Try Demo Persona dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPersonaOpen((p) => !p)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-[#E5DFD3] hover:border-[#D97706] bg-white text-[#111827] font-bold text-base transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#D97706]" />
                  Try Demo Persona
                </button>

                {personaOpen && (
                  <div className="absolute left-0 top-full mt-2 w-80 bg-white border border-[#E5DFD3] rounded-2xl shadow-xl p-2 z-50">
                    <div className="px-2.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#D97706]">
                      1-Click Brief Personas
                    </div>
                    {DEMO_PERSONAS.map((persona) => (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() => {
                          onLoadPersona(persona);
                          setPersonaOpen(false);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-xl border border-transparent hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-extrabold text-[#111827]">
                          {persona.label}
                        </div>
                        <p className="text-[11.5px] text-[#4B5563] mt-0.5 leading-snug">
                          {persona.summary}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Trust signals */}
            <p className="text-xs text-[#9CA3AF] font-medium">
              No login required · Works 100% in your browser · Powered by Google Gemini (free tier)
            </p>
          </div>

          {/* ── Right: Warm Daylight Live UI Preview Card ── */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-sm">
              {/* Decorative shadow card */}
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl bg-[#D97706]/10 border border-[#D97706]/20" />

              <div className="relative bg-white border border-[#E5DFD3] rounded-3xl p-6 shadow-lg space-y-5">
                {/* Header chip */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/brand/logo-mark.svg"
                      alt="Let's See"
                      width={22}
                      height={22}
                    />
                    <span className="text-sm font-extrabold text-[#111827]">
                      Let&apos;s See
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#CCFBF1] text-[#0F766E]">
                    AI/ML Engineer
                  </span>
                </div>

                {/* Readiness ring + label */}
                <div className="flex items-center gap-4">
                  <ReadinessRing pct={58} />
                  <div>
                    <div className="text-xs font-bold text-[#374151] mb-1.5">
                      Skill Gap · Why
                    </div>
                    <p className="text-[11.5px] text-[#4B5563] leading-snug">
                      Strong in Python, but missing PyTorch and
                      production ML pipelines — focus there first.
                    </p>
                  </div>
                </div>

                {/* Roadmap preview row */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Week 1 · 8 hrs
                  </div>
                  {["NumPy & Pandas deep dive", "PyTorch intro: tensors & autograd"].map(
                    (task, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E5DFD3]"
                      >
                        <span
                          className={`w-4 h-4 rounded border shrink-0 ${
                            i === 0
                              ? "bg-[#0F766E] border-[#0F766E]"
                              : "border-[#D1D5DB]"
                          } flex items-center justify-center`}
                        >
                          {i === 0 && (
                            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" fill="white">
                              <path
                                d="M2 6l3 3 5-5"
                                stroke="white"
                                strokeWidth="2"
                                fill="none"
                                strokeLinecap="round"
                              />
                            </svg>
                          )}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            i === 0 ? "line-through text-[#9CA3AF]" : "text-[#111827]"
                          }`}
                        >
                          {task}
                        </span>
                      </div>
                    )
                  )}
                </div>

                {/* Adjust My Plan preview */}
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#D97706]/10 border border-[#D97706]/25">
                  <span className="text-xs font-bold text-[#92400E]">
                    Adjust My Plan
                  </span>
                  <span className="text-[11px] text-[#92400E] font-medium">
                    &ldquo;Missed 2 weeks&rdquo; →
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
