"use client";

import {
  ClipboardCheck,
  Lightbulb,
  Map,
  ArrowRight,
  BrainCircuit,
  Zap,
  TrendingUp,
} from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: ClipboardCheck,
    color: "text-brand-ink bg-brand-soft border border-brand-border",
    label: "Calibrated 5-Q Check",
    description:
      "5 scenario-based MCQs mapped to your target role. We compare your self-rating vs. actual answers to get your honest skill level.",
  },
  {
    num: "02",
    icon: Lightbulb,
    color: "text-progress-ink bg-progress-soft border border-progress-border",
    label: "Honest Gap + Why",
    description:
      "Every gap comes with a plain-English \"why\" — no filler. See exactly what you have, what's partial, and what's missing.",
  },
  {
    num: "03",
    icon: Map,
    color: "text-ink bg-muted border border-subtle",
    label: "Adaptive Roadmap",
    description:
      "A time-budgeted weekly roadmap built for your hours/week and deadline. Missed time? One click re-balances your plan and explains what changed.",
  },
];

const CURATED_ROLES = [
  {
    label: "AI / ML Engineer",
    icon: BrainCircuit,
    color: "text-brand-ink bg-brand-soft border-brand-border",
  },
  {
    label: "Full Stack Developer",
    icon: Zap,
    color: "text-progress-ink bg-progress-soft border-progress-border",
  },
  {
    label: "Data Scientist / Analyst",
    icon: TrendingUp,
    color: "text-ink bg-muted border-subtle",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-surface border-t border-subtle py-16 sm:py-20 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-canvas border border-subtle text-xs font-bold text-ink-2 mb-1">
            How it works
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Three steps. One honest plan.
          </h2>
          <p className="text-base text-ink-2 max-w-xl mx-auto">
            No sign-up. No generic advice. Just your profile → your gap → your roadmap.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 relative">
          {STEPS.map(({ num, icon: Icon, color, label, description }, idx) => (
            <div
              key={num}
              className="relative flex flex-col items-center text-center sm:items-start sm:text-left gap-4"
            >
              <div className="flex items-center justify-center sm:justify-start gap-3 w-full">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                {idx < STEPS.length - 1 && (
                  <div className="hidden sm:flex flex-1 items-center gap-1 ml-2">
                    <div className="flex-1 border-t-2 border-dashed border-subtle" />
                    <ArrowRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                  </div>
                )}
              </div>

              <div>
                <div className="font-mono text-xs font-bold text-ink-muted mb-0.5 uppercase tracking-widest">
                  {num}
                </div>
                <div className="text-base font-extrabold text-ink mb-1.5">
                  {label}
                </div>
                <p className="text-sm text-ink-2 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-subtle pt-10 space-y-4">
          <div className="text-center font-mono text-xs font-bold text-ink-muted uppercase tracking-widest mb-4">
            Deeply curated for
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {CURATED_ROLES.map(({ label, icon: Icon, color }) => (
              <div
                key={label}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-sm ${color}`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-ink-muted mt-2">
            + Custom role support via AI — any path you have in mind
          </p>
        </div>
      </div>
    </section>
  );
}
