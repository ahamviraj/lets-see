"use client";

import { ArrowRight, X, BookOpen } from "lucide-react";

interface ResumeBannerProps {
  roleTitle: string;
  onResume: () => void;
  onStartFresh: () => void;
}

export function ResumeBanner({
  roleTitle,
  onResume,
  onStartFresh,
}: ResumeBannerProps) {
  return (
    <div className="bg-brand-soft border-b border-brand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-brand-ink">
          <BookOpen className="w-4 h-4 text-brand shrink-0" />
          <span className="font-medium">
            You have a saved plan for{" "}
            <span className="font-extrabold">{roleTitle}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-brand hover:bg-brand-hover text-on-brand text-xs font-bold transition-colors cursor-pointer"
          >
            Resume saved plan
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onStartFresh}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-brand-border hover:border-brand text-xs font-bold text-brand-ink transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Start fresh
          </button>
        </div>
      </div>
    </div>
  );
}
