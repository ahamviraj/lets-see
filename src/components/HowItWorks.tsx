"use client";

import { ClipboardCheck, Lightbulb, Map, ArrowRight, BrainCircuit, Zap, TrendingUp } from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: ClipboardCheck,
    color: "text-[#D97706] bg-[#FEF3C7]",
    label: "Calibrated 5-Q Check",
    description:
      "5 scenario-based MCQs mapped to your target role. We compare your self-rating vs. actual answers to get your honest skill level.",
  },
  {
    num: "02",
    icon: Lightbulb,
    color: "text-[#0F766E] bg-[#CCFBF1]",
    label: "Honest Gap + Why",
    description:
      "Every gap comes with a plain-English \"why\" — no filler. See exactly what you have, what's partial, and what's missing.",
  },
  {
    num: "03",
    icon: Map,
    color: "text-[#7C3AED] bg-[#EDE9FE]",
    label: "Adaptive Roadmap",
    description:
      "A time-budgeted weekly roadmap built for your hours/week and deadline. Missed time? One click re-balances your plan and explains what changed.",
  },
];

const CURATED_ROLES = [
  { label: "AI / ML Engineer", icon: BrainCircuit, color: "text-[#D97706] bg-[#FEF3C7] border-[#FDE68A]" },
  { label: "Full Stack Developer", icon: Zap, color: "text-[#0F766E] bg-[#CCFBF1] border-[#99F6E4]" },
  { label: "Data Scientist / Analyst", icon: TrendingUp, color: "text-[#7C3AED] bg-[#EDE9FE] border-[#DDD6FE]" },
];

export function HowItWorks() {
  return (
    <section className="bg-white border-t border-[#E5DFD3] py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Section header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E5DFD3] text-xs font-bold text-[#374151] mb-1">
            How it works
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
            Three steps. One honest plan.
          </h2>
          <p className="text-base text-[#6B7280] max-w-xl mx-auto">
            No sign-up. No generic advice. Just your profile → your gap → your roadmap.
          </p>
        </div>

        {/* 3-step strip */}
        <div className="grid sm:grid-cols-3 gap-6 relative">
          {/* Connecting arrow lines (desktop only) */}
          <div
            aria-hidden
            className="hidden sm:block absolute top-[46px] left-[calc(33.333%-1rem)] right-[calc(33.333%-1rem)] h-px border-t-2 border-dashed border-[#E5DFD3]"
          />

          {STEPS.map(({ num, icon: Icon, color, label, description }, idx) => (
            <div key={num} className="relative flex flex-col items-center text-center sm:items-start sm:text-left gap-4">
              {/* Step icon */}
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                {idx < STEPS.length - 1 && (
                  <ArrowRight className="hidden sm:block w-4 h-4 text-[#D1D5DB] absolute -right-5 top-4" />
                )}
              </div>

              <div>
                <div className="font-mono text-xs font-bold text-[#9CA3AF] mb-0.5 uppercase tracking-widest">
                  {num}
                </div>
                <div className="text-base font-extrabold text-[#111827] mb-1.5">{label}</div>
                <p className="text-sm text-[#6B7280] leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Curated roles + custom note */}
        <div className="border-t border-[#E5DFD3] pt-10 space-y-4">
          <div className="text-center text-xs font-bold text-[#9CA3AF] uppercase tracking-widest mb-4">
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
          <p className="text-center text-xs text-[#9CA3AF] mt-2">
            + Custom role support via AI — any path you have in mind
          </p>
        </div>
      </div>
    </section>
  );
}
