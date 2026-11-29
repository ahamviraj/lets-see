"use client";

import { ArrowRight, X, BookOpen } from "lucide-react";

interface ResumeBannerProps {
  roleTitle: string;
  onResume: () => void;
  onStartFresh: () => void;
}

export function ResumeBanner({ roleTitle, onResume, onStartFresh }: ResumeBannerProps) {
  return (
    <div className="bg-[#FFFBEB] border-b border-[#FDE68A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-[#92400E]">
          <BookOpen className="w-4 h-4 text-[#D97706] shrink-0" />
          <span className="font-medium">
            You have a saved plan for{" "}
            <span className="font-extrabold">{roleTitle}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Resume saved plan
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onStartFresh}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FDE68A] hover:border-[#D97706] text-xs font-bold text-[#92400E] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Start fresh
          </button>
        </div>
      </div>
    </div>
  );
}
