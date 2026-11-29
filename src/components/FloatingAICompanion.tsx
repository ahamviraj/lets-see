"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Compass,
  Loader2,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type {
  CompanionActionType,
  CompanionCardResponse,
  StudentProfile,
} from "@/types/career";
import { COMPANION_STARTERS } from "@/lib/companionData";
import { getProfileRoleLabel } from "@/data/roles";

interface FloatingAICompanionProps {
  view: "landing" | "workspace";
  profile: StudentProfile;
  onExecuteAction: (actionType: CompanionActionType, payload?: string) => void;
}

export function FloatingAICompanion({
  view,
  profile,
  onExecuteAction,
}: FloatingAICompanionProps) {
  const [open, setOpen] = useState(false);
  const [whisperDismissed, setWhisperDismissed] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeStarterId, setActiveStarterId] = useState<string>(
    COMPANION_STARTERS[0].id
  );
  const [card, setCard] = useState<CompanionCardResponse>(
    COMPANION_STARTERS[0].card
  );

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleSelectStarter(starterId: string) {
    const found = COMPANION_STARTERS.find((s) => s.id === starterId);
    if (!found) return;
    setActiveStarterId(found.id);
    setCard(found.card);
    setError(null);
  }

  async function handleAskCustom(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length < 2 || loading) return;

    setLoading(true);
    setError(null);
    setActiveStarterId("custom");

    try {
      const res = await fetch("/api/companion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          view,
          activeRoleLabel: getProfileRoleLabel(profile),
          hoursPerWeek: profile.hoursPerWeek,
          timelineWeeks: profile.timelineWeeks,
          currentSkills: profile.skills.map((s) => s.name),
        }),
      });
      if (!res.ok) {
        throw new Error(`Companion request failed (${res.status})`);
      }
      const data = (await res.json()) as CompanionCardResponse;
      setCard(data);
      setQuestion("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach AI companion — pick any quick guide above."
      );
    } finally {
      setLoading(false);
    }
  }

  const showWhisper = view === "landing" && !open && !whisperDismissed;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end gap-3">
      {/* Structured Scoped AI Card Drawer */}
      {open && (
        <div
          role="dialog"
          aria-label="Ask Let's See AI Career Companion"
          className="animate-scale-in w-[calc(100vw-2.75rem)] sm:w-[410px] max-h-[82vh] flex flex-col bg-surface border border-subtle rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Drawer Header */}
          <div className="px-5 py-4 border-b border-subtle bg-gradient-to-r from-brand-soft/65 via-surface to-progress-soft/45 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-brand text-on-brand flex items-center justify-center shadow-xs shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-ink leading-tight">
                  Ask Let&apos;s See
                </div>
                <div className="font-mono text-[10.5px] font-bold text-ink-muted truncate">
                  Scoped AI Guide · Card Output
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI companion"
              className="p-1.5 rounded-xl border border-subtle bg-surface hover:border-ink text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
            {/* Quick Starter Chips */}
            <div>
              <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink-muted mb-2">
                Instant Career Questions
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COMPANION_STARTERS.map((starter) => {
                  const selected = activeStarterId === starter.id;
                  return (
                    <button
                      key={starter.id}
                      type="button"
                      onClick={() => handleSelectStarter(starter.id)}
                      className={`px-2.5 py-1.5 rounded-xl border text-[11.5px] font-bold transition-colors cursor-pointer text-left ${
                        selected
                          ? "border-brand bg-brand-soft text-brand-ink"
                          : "border-subtle bg-canvas text-ink-2 hover:border-ink"
                      }`}
                    >
                      {starter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Question Input */}
            <form onSubmit={handleAskCustom} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about a role, skills, or 6 hrs/wk..."
                className="flex-1 px-3 py-2 rounded-xl border border-subtle bg-canvas text-xs font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface"
              />
              <button
                type="submit"
                disabled={loading || question.trim().length < 2}
                aria-label="Ask Gemini companion"
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-contrast hover:bg-contrast-hover disabled:opacity-45 text-on-contrast text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
              </button>
            </form>

            {error && (
              <div className="text-xs font-semibold text-danger-ink bg-danger-soft border border-danger-border rounded-xl px-3 py-2">
                {error}
              </div>
            )}

            {/* Single Crisp Structured Card (No Chatroom Blobs!) */}
            {loading ? (
              <div className="rounded-2xl border border-subtle bg-canvas p-4 space-y-3 animate-pulse">
                <div className="h-4 w-36 bg-brand-soft rounded" />
                <div className="h-14 w-full bg-muted rounded-lg" />
                <div className="h-12 w-full bg-brand-soft/60 rounded-lg" />
                <div className="h-9 w-full bg-muted rounded-xl" />
              </div>
            ) : (
              <div
                key={`${card.title}-${activeStarterId}`}
                className="animate-fade-up rounded-2xl border border-subtle bg-canvas p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-ink leading-snug">
                    {card.title}
                  </h4>
                  <span className="font-mono text-[9.5px] font-bold uppercase px-2 py-0.5 rounded bg-surface border border-subtle text-ink-muted shrink-0">
                    {card.source === "preset"
                      ? "GUIDE"
                      : card.source === "fallback"
                      ? "FALLBACK"
                      : (card.modelUsed ?? "GEMINI").toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-ink-2 leading-relaxed">
                  {card.answer}
                </p>

                <div className="rounded-xl bg-brand-soft/75 border border-brand-border p-3">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-ink mb-0.5">
                    Why This Matters
                  </div>
                  <p className="text-[11.5px] text-ink leading-snug">
                    {card.why}
                  </p>
                </div>

                {card.tips.length > 0 && (
                  <ul className="space-y-1.5">
                    {card.tips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="text-[11.5px] text-ink-2 flex items-start gap-1.5 leading-snug"
                      >
                        <Compass className="w-3.5 h-3.5 text-progress shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onExecuteAction(card.actionType, card.actionPayload);
                    setOpen(false);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-extrabold transition-colors cursor-pointer"
                >
                  <span>{card.actionLabel.replace(/\s*→$/, "")}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom-Right Trigger Row: Dismissible Whisper + Glowing Orb FAB */}
      <div className="flex items-center gap-2.5">
        {showWhisper && (
          <div className="animate-scale-in hidden sm:inline-flex items-center gap-2 pl-3.5 pr-2 py-1.5 rounded-full bg-surface border border-subtle shadow-lg text-xs font-bold text-ink">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="hover:text-brand transition-colors cursor-pointer"
            >
              Unsure where to start? <span className="text-brand">Ask AI</span>
            </button>
            <button
              type="button"
              onClick={() => setWhisperDismissed(true)}
              aria-label="Dismiss AI prompt"
              className="p-0.5 rounded-full hover:bg-muted text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        <div className="relative flex items-center justify-center">
          {!open && (
            <span
              aria-hidden
              className="animate-orb-halo pointer-events-none absolute inset-0 rounded-full bg-brand/35"
            />
          )}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label={
              open
                ? "Close Ask Let's See AI Companion"
                : "Open Ask Let's See AI Companion"
            }
            className="relative w-14 h-14 rounded-full p-[3px] shadow-xl hover:scale-105 active:scale-95 transition-transform cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand"
            style={{
              background:
                "conic-gradient(from 130deg, var(--accent-primary), var(--accent-secondary), var(--accent-primary))",
            }}
          >
            <span className="w-full h-full rounded-full bg-surface flex items-center justify-center text-brand">
              {open ? (
                <X className="w-5 h-5 text-ink" />
              ) : (
                <Sparkles className="w-5 h-5 text-brand" />
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
