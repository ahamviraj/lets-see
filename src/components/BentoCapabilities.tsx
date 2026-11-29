"use client";

import {
  Clock,
  ShieldCheck,
  SlidersHorizontal,
  BookMarked,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

const RESOURCE_BADGES = [
  { label: "Python Docs", href: "https://docs.python.org/3/" },
  { label: "MDN Web Docs", href: "https://developer.mozilla.org/" },
  { label: "Scikit-learn", href: "https://scikit-learn.org/stable/" },
  { label: "PyTorch", href: "https://pytorch.org/tutorials/" },
  { label: "PostgreSQL", href: "https://www.postgresql.org/docs/" },
  { label: "React Docs", href: "https://react.dev/learn" },
];

export function BentoCapabilities() {
  return (
    <section
      id="features"
      className="bg-canvas border-t border-subtle py-16 sm:py-20 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-soft text-brand-ink border border-brand-border">
            Inside the Platform
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Built to replace guesswork, not just generate text.
          </h2>
          <p className="text-base text-ink-2">
            Every output inside Let&apos;s See renders as structured cards grounded in role rubrics, real diagnostics, and your weekly calendar.
          </p>
        </div>

        {/* 4-Card Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
          {/* Card 1: 5-Q Skill Calibration Diff */}
          <div className="hover-lift md:col-span-3 bg-surface border border-subtle rounded-3xl p-6 shadow-xs hover:shadow-md flex flex-col justify-between gap-5 hover:border-brand/60">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-brand-soft text-brand-ink border border-brand-border flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="font-mono text-[10.5px] font-bold uppercase px-2.5 py-1 rounded-md bg-muted text-ink-2">
                  Calibration Engine
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-ink pt-1">
                Honest Skill Calibration (&ldquo;Why&rdquo; Included)
              </h3>
              <p className="text-sm text-ink-2 leading-relaxed">
                Self-ratings alone lie in both directions. Comparing your confidence against 5 role-specific checks calibrates every skill cleanly.
              </p>
            </div>

            <div className="rounded-2xl bg-canvas border border-subtle p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-ink">
                  Model Evaluation &amp; Validation
                </span>
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-brand-soft text-brand-ink border border-brand-border">
                  Advanced &rarr; Intermediate
                </span>
              </div>
              <p className="text-xs text-ink-2 leading-snug">
                &ldquo;You rated yourself Advanced, but missed data-leakage ordering on Q1 — prioritizing leakage-safe Scikit-learn pipelines in Week 2.&rdquo;
              </p>
            </div>
          </div>

          {/* Card 2: Time-Budgeted Guardrails */}
          <div className="hover-lift md:col-span-3 bg-surface border border-subtle rounded-3xl p-6 shadow-xs hover:shadow-md flex flex-col justify-between gap-5 hover:border-progress/60">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-progress-soft text-progress-ink border border-progress-border flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <span className="font-mono text-[10.5px] font-bold uppercase px-2.5 py-1 rounded-md bg-muted text-ink-2">
                  Hard Hour Cap
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-ink pt-1">
                Strictly Respects Your Weekly Hours
              </h3>
              <p className="text-sm text-ink-2 leading-relaxed">
                Whether you study 6 hrs/week beside board exams or 20 hrs/week over summer break, every block clamps cleanly inside your budget.
              </p>
            </div>

            <div className="rounded-2xl bg-canvas border border-subtle p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-ink">
                <span>Week 1–2 · Python &amp; Pandas</span>
                <span className="font-mono text-progress-ink">
                  10h / 10h cap
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-progress" />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
                <span>3 micro-deliverables</span>
                <span>1 verifiable milestone</span>
              </div>
            </div>
          </div>

          {/* Card 3: Adjust My Plan */}
          <div className="hover-lift md:col-span-2 bg-brand-soft/55 border border-brand-border rounded-3xl p-6 shadow-xs hover:shadow-md flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-surface text-brand border border-brand-border flex items-center justify-center">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-ink pt-1">
                Adaptive &ldquo;Adjust My Plan&rdquo;
              </h3>
              <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
                Exams or burnout hit? Tap{" "}
                <strong className="text-ink">&ldquo;I missed 2 weeks&rdquo;</strong>{" "}
                to re-balance only remaining work while keeping ticked tasks.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["I missed 2 weeks", "Drop to 6h/wk", "Boost to 15h/wk"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="font-mono text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-surface border border-brand-border text-brand-ink"
                  >
                    {chip}
                  </span>
                )
              )}
            </div>
          </div>

          {/* Card 4: Verified Docs + Custom Transparency */}
          <div className="hover-lift md:col-span-4 bg-surface border border-subtle rounded-3xl p-6 shadow-xs hover:shadow-md flex flex-col justify-between gap-4 hover:border-ink/40">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-muted text-ink border border-subtle flex items-center justify-center">
                  <BookMarked className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold text-progress-ink px-2.5 py-1 rounded-md bg-progress-soft border border-progress-border">
                  <CheckCircle2 className="w-3 h-3" />
                  Stable Official Links Only
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-ink pt-1">
                Zero-Hallucination Curated Docs + Level-Matched Projects
              </h3>
              <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
                Curated tracks link strictly to verified official documentation homepages — never broken blog posts — and unlisted roles clearly display an AI transparency badge.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {RESOURCE_BADGES.map((res) => (
                <a
                  key={res.label}
                  href={res.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-canvas border border-subtle text-ink-2 hover:text-ink hover:border-brand transition-colors"
                >
                  <span>{res.label}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
