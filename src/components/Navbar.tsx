"use client";

import { useState, useRef, useEffect } from "react";
import {
  BookmarkPlus,
  ChevronDown,
  Download,
  LayoutDashboard,
  LogIn,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  AuthUserProfile,
  DemoPersona,
  JourneyStage,
  SavedUserPersona,
} from "@/types/career";
import { DEMO_PERSONAS } from "@/data/roles";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { BrandLogoMark } from "@/components/BrandLogoMark";

interface NavbarProps {
  activeStage: JourneyStage;
  unlockedStage: JourneyStage;
  onSelectStage: (stage: JourneyStage) => void;
  showDashboard: boolean;
  onSelectDashboard: () => void;
  onGoHome: () => void;
  onGoAbout: () => void;
  onOpenSupport: () => void;
  user: AuthUserProfile | null;
  onOpenAuth: () => void;
  activePersonaId: string | null;
  savedPersonas: SavedUserPersona[];
  onSaveCurrentPersona: () => void;
  onLoadSavedPersona: (saved: SavedUserPersona) => void;
  onDeleteSavedPersona: (id: string) => void;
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
  showDashboard,
  onSelectDashboard,
  onGoHome,
  onGoAbout,
  onOpenSupport,
  user,
  onOpenAuth,
  activePersonaId,
  savedPersonas,
  onSaveCurrentPersona,
  onLoadSavedPersona,
  onDeleteSavedPersona,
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
    <header className="sticky top-0 z-40 bg-header backdrop-blur-md border-b border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2">
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={onGoHome}
          className="order-1 flex items-center gap-2.5 sm:gap-3 text-left group cursor-pointer shrink-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-canvas border border-subtle p-1.5 flex items-center justify-center shrink-0 group-hover:border-brand transition-colors">
            <BrandLogoMark size={26} />
          </div>
          <div>
            <div className="text-sm sm:text-lg font-extrabold tracking-tight text-ink leading-tight">
              Let&apos;s See
            </div>
            <div className="hidden sm:block text-[11px] sm:text-xs font-semibold text-brand leading-tight">
              What will you do next?
            </div>
          </div>
        </button>

        {/* Pinned Dashboard + 3-Question Stepper */}
        <nav
          aria-label="Career journey progress"
          className="order-3 lg:order-2 w-full lg:w-auto grid grid-cols-4 lg:flex items-center gap-1.5 sm:gap-2"
        >
          <button
            type="button"
            onClick={onSelectDashboard}
            className={`flex items-center justify-center lg:justify-start gap-1.5 px-2 lg:px-2.5 2xl:px-3 py-1.5 rounded-full border text-xs 2xl:text-sm font-bold transition-all cursor-pointer ${
              showDashboard
                ? "border-brand bg-brand-soft text-brand-ink shadow-xs"
                : "border-subtle bg-surface text-ink-2 hover:border-ink hover:text-ink"
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden truncate">Dash</span>
            <span className="hidden sm:inline whitespace-nowrap">Dashboard</span>
          </button>

          {STEPS.map(({ stage, label, shortLabel }) => {
            const isActive = !showDashboard && activeStage === stage;
            const isDone =
              stage < activeStage || (stage < unlockedStage && !isActive);
            const isUnlocked = stage <= unlockedStage;

            let pillStyle =
              "border-subtle bg-canvas text-ink-muted opacity-75 cursor-not-allowed";
            let badgeStyle = "bg-muted text-ink-2";

            if (isActive) {
              pillStyle =
                "border-brand bg-brand-soft text-brand-ink cursor-pointer shadow-xs";
              badgeStyle = "bg-brand text-on-brand";
            } else if (isDone || isUnlocked) {
              pillStyle =
                "border-progress-border bg-progress-soft text-progress-ink hover:opacity-90 cursor-pointer";
              badgeStyle = "bg-progress text-on-progress";
            }

            return (
              <button
                key={stage}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onSelectStage(stage)}
                className={`flex items-center justify-center lg:justify-start gap-1.5 px-2 lg:px-2.5 2xl:px-3.5 py-1.5 rounded-full border text-xs 2xl:text-sm font-bold transition-all ${pillStyle}`}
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

        {/* Navigation + Theme Dropdown */}
        <div className="order-4 lg:order-3 w-full lg:w-auto flex items-center justify-between lg:justify-start gap-2">
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={onGoHome}
              className="px-2 py-1 rounded-lg text-xs font-bold text-ink-2 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={onGoAbout}
              className="px-2 py-1 rounded-lg text-xs font-bold text-ink-2 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={onOpenSupport}
              className="px-2 py-1 rounded-lg text-xs font-bold text-ink-2 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
            >
              Support
            </button>
          </div>

          <div className="flex items-center gap-2 ml-auto lg:ml-0">
            <button
              type="button"
              onClick={onGoAbout}
              className="hidden lg:inline-flex px-2 py-1.5 rounded-xl text-xs font-bold text-ink-2 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={onOpenSupport}
              className="hidden lg:inline-flex px-2 py-1.5 rounded-xl text-xs font-bold text-ink-2 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
            >
              Support
            </button>
            <ThemeSwitcher compact />
          </div>
        </div>

        {/* Right Actions: Account + Demo Personas + Export + Reset */}
        <div className="order-2 lg:order-4 flex items-center gap-1.5 sm:gap-2">
          {user ? (
            <button
              type="button"
              onClick={onSelectDashboard}
              title={`Signed in as ${user.email}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-progress-border bg-progress-soft text-progress-ink text-xs font-extrabold cursor-pointer"
            >
              <span className="w-4 h-4 rounded-full bg-progress text-on-progress text-[10px] font-bold inline-flex items-center justify-center">
                {user.displayName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden sm:inline max-w-[72px] truncate">
                {user.displayName.split(" ")[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              title="Sign in to sync your roadmap across devices"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-subtle bg-surface hover:border-brand text-xs font-bold text-ink transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-brand" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-subtle bg-surface hover:border-brand text-xs sm:text-sm font-bold text-ink transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand" />
              <span className="2xl:hidden">Personas</span>
              <span className="hidden 2xl:inline">Demo Personas</span>
              <ChevronDown className="w-3.5 h-3.5 text-ink-muted" />
            </button>

            {menuOpen && (
              <div className="animate-scale-in absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] max-h-[75vh] overflow-y-auto bg-surface border border-subtle rounded-2xl shadow-xl p-2 z-50 space-y-2">
                {canExport && (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveCurrentPersona();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-brand-soft hover:bg-brand text-brand-ink hover:text-on-brand border border-brand-border text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Save Current Workspace to My Personas</span>
                  </button>
                )}

                {savedPersonas.length > 0 && (
                  <div>
                    <div className="px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-progress-ink flex items-center justify-between">
                      <span>My Saved Personas ({savedPersonas.length})</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      {savedPersonas.map((saved) => {
                        const isSelected = activePersonaId === saved.id;
                        return (
                          <div
                            key={saved.id}
                            className={`flex items-start gap-1 rounded-xl border transition-colors ${
                              isSelected
                                ? "border-progress bg-progress-soft/60"
                                : "border-transparent hover:bg-canvas"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onLoadSavedPersona(saved);
                                setMenuOpen(false);
                              }}
                              className="flex-1 text-left px-3 py-2 cursor-pointer min-w-0"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold text-ink truncate">
                                  {saved.label}
                                </span>
                                <span className="font-mono text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-muted text-ink-2 shrink-0">
                                  {isSelected
                                    ? "ACTIVE"
                                    : saved.origin === "not-sure-ai"
                                    ? "AI PICK"
                                    : "SAVED"}
                                </span>
                              </div>
                              <p className="text-[11px] text-ink-2 mt-0.5 leading-snug truncate">
                                {saved.summary}
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSavedPersona(saved.id)}
                              title="Remove saved persona"
                              aria-label={`Delete ${saved.label}`}
                              className="p-2 text-ink-muted hover:text-danger-ink cursor-pointer shrink-0 mt-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className={savedPersonas.length > 0 ? "pt-1.5 border-t border-soft" : ""}>
                  <div className="px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-brand-ink">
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
                              ? "border-brand bg-brand-soft"
                              : "border-transparent hover:bg-canvas"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-ink">
                              {persona.label}
                            </span>
                            {isSelected && (
                              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand text-on-brand">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] text-ink-2 mt-0.5 leading-snug">
                            {persona.summary}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onExportJson}
            disabled={!canExport}
            title="Export current profile and plan as JSON"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-subtle bg-surface hover:border-ink disabled:opacity-45 disabled:cursor-not-allowed text-xs sm:text-sm font-bold text-ink transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">Export JSON</span>
            <span className="2xl:hidden">JSON</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reset workspace"
            className="inline-flex items-center justify-center p-2 rounded-xl border border-subtle bg-surface hover:border-ink text-ink-2 hover:text-ink transition-colors cursor-pointer"
            aria-label="Reset profile"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
