"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "Do I need an account, login, or my own Gemini API key?",
    a: "Zero login wall and zero setup needed. Your workspace persists automatically in your browser's localStorage (with 1-click Export JSON backup), while AI requests run safely through our Next.js server-side routes.",
  },
  {
    q: "What if my target career isn't one of the 3 curated roles?",
    a: "You have two options: pick 'Not sure — Help me pick' so Gemini explores best-fit tracks for your background, or type any custom role (e.g., Cybersecurity, Android Developer, Backend/Cloud). Custom paths cleanly display an AI transparency badge.",
  },
  {
    q: "How does the 5-question quiz handle over- or under-confidence?",
    a: "Instead of blindly accepting 'Intermediate' or 'Advanced' self-ratings, Let's See checks how you perform on scenario questions and outputs a calibrated score with a plain-English 'why' card for each skill.",
  },
  {
    q: "What happens if exams or projects interrupt my plan for 2 weeks?",
    a: "Open Step 3's 'Adjust My Plan' panel and tap 'I missed 2 weeks' (or lower your weekly hours). Gemini preserves all tasks you already checked off and re-balances only your remaining weeks.",
  },
] as const;

export function HomeFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="bg-surface border-t border-subtle py-16 sm:py-20 scroll-mt-20"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-canvas border border-subtle text-xs font-bold text-ink-2">
            <HelpCircle className="w-3.5 h-3.5 text-brand" />
            <span>Quick Answers</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border transition-colors overflow-hidden ${
                  isOpen
                    ? "border-brand/50 bg-canvas shadow-xs"
                    : "border-subtle bg-canvas hover:border-ink/30"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-muted/45 transition-colors"
                >
                  <span className="text-sm sm:text-base font-extrabold text-ink">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-ink-muted shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-brand" : ""
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-ink-2 leading-relaxed border-t border-soft">
                      {item.a}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
