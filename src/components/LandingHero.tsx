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
  {
    label: "AI / ML Engineer",
    icon: BrainCircuit,
    color: "text-brand-ink bg-brand-soft border-brand-border",
  },
  {
    label: "Full Stack Dev",
    icon: Zap,
    color: "text-progress-ink bg-progress-soft border-progress-border",
  },
  {
    label: "Data Scientist",
    icon: TrendingUp,
    color: "text-ink bg-muted border-subtle",
  },
];

function ReadinessRing({ pct }: { pct: number }) {
  const r = 36;
  const circumference = 2 * Math.PI * r;
  const filled = (pct / 100) * circumference;

  return (
    <svg width="96" height="96" viewBox="0 0 96 96" className="shrink-0">
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        stroke="var(--border-subtle)"
        strokeWidth="8"
      />
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        stroke="var(--accent-secondary)"
        strokeWidth="8"
        strokeDasharray={`${filled} ${circumference - filled}`}
        strokeDashoffset={circumference / 4}
        strokeLinecap="round"
      />
      <text
        x="48"
        y="45"
        textAnchor="middle"
        className="font-mono font-bold"
        fill="var(--text-primary)"
        fontSize="15"
        fontWeight="800"
      >
        {pct}%
      </text>
      <text
        x="48"
        y="60"
        textAnchor="middle"
        fill="var(--text-muted)"
        fontSize="9"
      >
        Ready
      </text>
    </svg>
  );
}

export function LandingHero({ onStartPlan, onLoadPersona }: LandingHeroProps) {
  const [personaOpen, setPersonaOpen] = useState(false);

  return (
    <section className="relative overflow-hidden bg-canvas">
      {/* Subtle theme-aware ambient glow blobs */}
      <div
        aria-hidden
        className="animate-float-slow pointer-events-none absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-brand-soft/70 blur-3xl"
      />
      <div
        aria-hidden
        className="animate-float-slow pointer-events-none absolute -bottom-20 -left-20 w-[320px] h-[320px] rounded-full bg-progress-soft/50 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-18 sm:pb-22">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* ── Left: Editorial Copy ── */}
          <div className="animate-fade-up flex flex-col gap-7">
            <div className="inline-flex w-fit items-center gap-2 px-3.5 py-1.5 rounded-full border border-brand-border bg-brand-soft text-xs font-bold text-brand-ink">
              <Sparkles className="w-3.5 h-3.5 text-brand" />
              UnsaidTalks Hackathon · Powered by Gemini
            </div>

            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.1] tracking-tight text-ink">
                Stop guessing.{" "}
                <span className="text-brand">See where you stand</span> — and
                what to do next.
              </h1>
              <p className="mt-5 text-lg sm:text-xl text-ink-2 leading-relaxed max-w-lg">
                An honest, AI-powered career calibration tool. 5 questions, a
                real skill gap, a time-budgeted roadmap — zero fluff.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {CURATED_ROLES.map(({ label, icon: Icon, color }) => (
                <span
                  key={label}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${color}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-subtle bg-surface text-xs font-bold text-ink-2">
                + Custom Role
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartPlan}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand font-bold text-base transition-colors shadow-sm cursor-pointer"
              >
                Start My Plan
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPersonaOpen((p) => !p)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-subtle hover:border-brand bg-surface text-ink font-bold text-base transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-brand" />
                  Try Demo Persona
                </button>

                {personaOpen && (
                  <div className="animate-scale-in absolute left-0 top-full mt-2 w-80 bg-surface border border-subtle rounded-2xl shadow-xl p-2 z-50">
                    <div className="px-2.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-brand-ink">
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
                        className="w-full text-left px-3 py-2.5 rounded-xl border border-transparent hover:bg-muted transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-extrabold text-ink">
                          {persona.label}
                        </div>
                        <p className="text-[11.5px] text-ink-2 mt-0.5 leading-snug">
                          {persona.summary}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <p className="text-xs text-ink-muted font-medium">
              No login required · Works 100% in your browser · Powered by Google Gemini (free tier)
            </p>
          </div>

          {/* ── Right: Theme-Adaptive Live UI Preview Card ── */}
          <div
            className="animate-fade-up flex justify-center lg:justify-end"
            style={{ animationDelay: "90ms" }}
          >
            <div className="relative w-full max-w-sm">
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl bg-brand/15 border border-brand/25" />

              <div className="hover-lift relative bg-surface border border-subtle rounded-3xl p-6 shadow-lg hover:shadow-xl space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/brand/logo-mark.svg"
                      alt="Let's See"
                      width={22}
                      height={22}
                    />
                    <span className="text-sm font-extrabold text-ink">
                      Let&apos;s See
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-progress-soft text-progress-ink border border-progress-border">
                    AI/ML Engineer
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <ReadinessRing pct={58} />
                  <div>
                    <div className="text-xs font-bold text-ink mb-1">
                      Skill Gap · Why
                    </div>
                    <p className="text-[11.5px] text-ink-2 leading-snug">
                      Strong in Python, but missing PyTorch and production ML
                      pipelines — focus there first.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Week 1 · 8 hrs
                  </div>
                  {["NumPy & Pandas deep dive", "PyTorch intro: tensors & autograd"].map(
                    (task, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-canvas border border-subtle"
                      >
                        <span
                          className={`w-4 h-4 rounded border shrink-0 flex items-center justify-center ${
                            i === 0
                              ? "bg-progress border-progress text-on-progress"
                              : "border-ink-muted/40"
                          }`}
                        >
                          {i === 0 && (
                            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" fill="none">
                              <path
                                d="M2 6l3 3 5-5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                            </svg>
                          )}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            i === 0 ? "line-through text-ink-muted" : "text-ink"
                          }`}
                        >
                          {task}
                        </span>
                      </div>
                    )
                  )}
                </div>

                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-brand-soft border border-brand-border">
                  <span className="text-xs font-bold text-brand-ink">
                    Adjust My Plan
                  </span>
                  <span className="text-[11px] text-brand-ink font-semibold">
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
