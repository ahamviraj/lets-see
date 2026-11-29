"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { ChevronDown, Download, RotateCcw, Sparkles } from "lucide-react";
import type { DemoPersona, JourneyStage } from "@/types/career";
import { DEMO_PERSONAS } from "@/data/roles";

interface NavbarProps {
  activeStage: JourneyStage;
  unlockedStage: JourneyStage;
  onSelectStage: (stage: JourneyStage) => void;
  onGoHome: () => void;
  activePersonaId: string | null;
  onLoadPersona: (persona: DemoPersona) => void;
  onExportJson: () => void;
  onReset: () => void;
  canExport: boolean;
}

const STEPS: { stage: JourneyStage; label: string; shortLabel: string }[] = [
  { stage: 1, label: "Where do I stand?", shortLabel: "Stand" },
  { stage: 2, label: "What do I need?", shortLabel: "Need" },
  { stage: 3, label: "What do I do next?", shortLabel: "Next" },
];

export function Navbar({
  activeStage,
  unlockedStage,
  onSelectStage,
  onGoHome,
  activePersonaId,
  onLoadPersona,
  onExportJson,
  onReset,
  canExport,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5DFD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 sm:gap-3 text-left group cursor-pointer shrink-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FAF8F5] border border-[#E5DFD3] p-1.5 flex items-center justify-center shrink-0 group-hover:border-[#D97706] transition-colors">
            <Image
              src="/brand/logo-mark.svg"
              alt="Let's See logo"
              width={28}
              height={28}
              priority
            />
          </div>
          <div>
            <div className="text-base sm:text-lg font-extrabold tracking-tight text-[#111827] leading-tight">
              Let&apos;s See
            </div>
            <div className="text-[11px] sm:text-xs font-semibold text-[#D97706] leading-tight">
              What will you do next?
            </div>
          </div>
        </button>

        {/* Pinned 3-Question Stepper */}
        <nav
          aria-label="Career journey progress"
          className="order-3 lg:order-2 w-full lg:w-auto grid grid-cols-3 lg:flex items-center gap-1.5 sm:gap-2"
        >
          {STEPS.map(({ stage, label, shortLabel }) => {
            const isActive = activeStage === stage;
            const isDone = stage < activeStage || (stage < unlockedStage && !isActive);
            const isUnlocked = stage <= unlockedStage;

            let pillStyle =
              "border-[#E5DFD3] bg-[#FAF8F5] text-[#6B7280] opacity-75 cursor-not-allowed";
            let badgeStyle = "bg-[#E5E7EB] text-[#374151]";

            if (isActive) {
              pillStyle =
                "border-[#D97706] bg-[#FEF3C7] text-[#92400E] cursor-pointer shadow-xs";
              badgeStyle = "bg-[#D97706] text-white";
            } else if (isDone || isUnlocked) {
              pillStyle =
                "border-[#0F766E]/40 bg-[#CCFBF1]/70 text-[#0F766E] hover:bg-[#CCFBF1] cursor-pointer";
              badgeStyle = "bg-[#0F766E] text-white";
            }

            return (
              <button
                key={stage}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onSelectStage(stage)}
                className={`flex items-center justify-center lg:justify-start gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-1.5 rounded-full border text-xs sm:text-sm font-bold transition-all ${pillStyle}`}
              >
                <span
                  className={`font-mono text-[10px] sm:text-[11px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full inline-flex items-center justify-center shrink-0 ${badgeStyle}`}
                >
                  {stage}
                </span>
                <span className="sm:hidden truncate">{shortLabel}</span>
                <span className="hidden sm:inline whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Persistent Demo Personas + Export + Reset */}
        <div className="order-2 lg:order-3 flex items-center gap-2">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5DFD3] bg-white hover:border-[#D97706] text-xs sm:text-sm font-bold text-[#111827] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Demo Personas</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B7280]" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5DFD3] rounded-2xl shadow-lg p-2 z-50">
                <div className="px-2.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#D97706]">
                  1-Click Brief Personas
                </div>
                <div className="flex flex-col gap-1">
                  {DEMO_PERSONAS.map((persona) => {
                    const isSelected = activePersonaId === persona.id;
                    return (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() => {
                          onLoadPersona(persona);
                          setMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? "border-[#D97706] bg-[#FFFBEB]"
                            : "border-transparent hover:bg-[#FAF8F5]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#111827]">
                            {persona.label}
                          </span>
                          {isSelected && (
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309]">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <p className="text-[11.5px] text-[#4B5563] mt-0.5 leading-snug">
                          {persona.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onExportJson}
            disabled={!canExport}
            title="Export current profile and plan as JSON"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5DFD3] bg-white hover:border-[#111827] disabled:opacity-45 disabled:cursor-not-allowed text-xs sm:text-sm font-bold text-[#111827] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset workspace"
            className="inline-flex items-center justify-center p-2 rounded-xl border border-[#E5DFD3] bg-white hover:border-[#111827] text-[#4B5563] hover:text-[#111827] transition-colors cursor-pointer"
            aria-label="Reset profile"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
