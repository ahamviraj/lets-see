"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  LifeBuoy,
  Loader2,
  Paperclip,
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

export type CompanionTab = "ai" | "support";

interface SupportAttachment {
  id: string;
  name: string;
  sizeKb: number;
  type: string;
  previewUrl?: string;
}

interface FloatingAICompanionProps {
  view: "landing" | "workspace";
  profile: StudentProfile;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  activeTab?: CompanionTab;
  onTabChange?: (tab: CompanionTab) => void;
  userDisplayName?: string;
  userEmail?: string;
  onExecuteAction: (actionType: CompanionActionType, payload?: string) => void;
}

const SUPPORT_TICKETS_KEY = "lets-see-support-tickets-v1";

export function FloatingAICompanion({
  view,
  profile,
  open: controlledOpen,
  onOpenChange,
  activeTab: controlledTab,
  onTabChange,
  userDisplayName = "",
  userEmail = "",
  onExecuteAction,
}: FloatingAICompanionProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [internalTab, setInternalTab] = useState<CompanionTab>("ai");
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const activeTab = controlledTab !== undefined ? controlledTab : internalTab;

  function setOpen(next: boolean | ((prev: boolean) => boolean)) {
    const resolved = typeof next === "function" ? next(open) : next;
    if (onOpenChange) onOpenChange(resolved);
    else setInternalOpen(resolved);
  }

  function setActiveTab(tab: CompanionTab) {
    if (onTabChange) onTabChange(tab);
    else setInternalTab(tab);
  }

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

  // Support / Report Problem state
  const [supportNameDraft, setSupportNameDraft] = useState<string | null>(null);
  const [supportEmailDraft, setSupportEmailDraft] = useState<string | null>(null);
  const supportName = supportNameDraft ?? userDisplayName;
  const supportEmail = supportEmailDraft ?? userEmail;
  const [supportPhone, setSupportPhone] = useState("");
  const [supportIssue, setSupportIssue] = useState("");
  const [attachments, setAttachments] = useState<SupportAttachment[]>([]);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (onOpenChange) onOpenChange(false);
        else setInternalOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onOpenChange]);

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

  function handleAttachmentAdd(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const mapped: SupportAttachment[] = files.slice(0, 5).map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      type: file.type || "file",
      previewUrl: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : undefined,
    }));
    setAttachments((prev) => [...prev, ...mapped].slice(0, 5));
    e.target.value = "";
  }

  function handleRemoveAttachment(id: string) {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
  }

  function handleSupportSubmit(e: React.FormEvent) {
    e.preventDefault();
    const emailTrimmed = supportEmail.trim();
    const issueTrimmed = supportIssue.trim();

    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setSupportError("Please enter a valid contact email address.");
      return;
    }
    if (issueTrimmed.length < 5) {
      setSupportError("Please describe your issue or feedback (at least 5 characters).");
      return;
    }

    const ticketId = `SUP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const ticket = {
      ticketId,
      createdAt: new Date().toISOString(),
      name: supportName.trim() || "Anonymous User",
      email: emailTrimmed,
      phone: supportPhone.trim() || null,
      issue: issueTrimmed,
      attachments: attachments.map((a) => ({
        name: a.name,
        sizeKb: a.sizeKb,
        type: a.type,
      })),
      context: {
        view,
        role: getProfileRoleLabel(profile),
      },
    };

    try {
      const existingRaw = window.localStorage.getItem(SUPPORT_TICKETS_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      window.localStorage.setItem(
        SUPPORT_TICKETS_KEY,
        JSON.stringify([ticket, ...existing].slice(0, 20))
      );
    } catch {
      // ignore storage errors
    }

    setSupportError(null);
    setSubmittedTicketId(ticketId);
  }

  const showWhisper = view === "landing" && !open && !whisperDismissed;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end gap-3">
      {/* Structured Scoped AI & Support Drawer */}
      {open && (
        <div
          role="dialog"
          aria-label="Ask Let's See AI Career Companion and Support"
          className="animate-scale-in w-[calc(100vw-2.75rem)] sm:w-[420px] max-h-[84vh] flex flex-col bg-surface border border-subtle rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Drawer Header */}
          <div className="px-5 pt-4 pb-3 border-b border-subtle bg-gradient-to-r from-brand-soft/65 via-surface to-progress-soft/45 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-brand text-on-brand flex items-center justify-center shadow-xs shrink-0">
                  {activeTab === "ai" ? (
                    <Sparkles className="w-4 h-4" />
                  ) : (
                    <LifeBuoy className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-ink leading-tight">
                    {activeTab === "ai" ? "Ask Let's See" : "Support & Report Problem"}
                  </div>
                  <div className="font-mono text-[10.5px] font-bold text-ink-muted truncate">
                    {activeTab === "ai"
                      ? "Scoped AI Guide · Card Output"
                      : "Bug Reports · Feedback · Help"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant drawer"
                className="p-1.5 rounded-xl border border-subtle bg-surface hover:border-ink text-ink-muted hover:text-ink transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher Tabs: Ask AI | Support / Report Problem */}
            <div
              role="tablist"
              aria-label="Assistant mode"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-canvas border border-subtle"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "ai"}
                onClick={() => setActiveTab("ai")}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  activeTab === "ai"
                    ? "bg-brand text-on-brand shadow-xs"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "support"}
                onClick={() => setActiveTab("support")}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  activeTab === "support"
                    ? "bg-brand text-on-brand shadow-xs"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                <LifeBuoy className="w-3.5 h-3.5" />
                <span>Report Problem</span>
              </button>
            </div>
          </div>

          {/* Drawer Body */}
          <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
            {activeTab === "support" ? (
              submittedTicketId ? (
                <div className="animate-fade-up rounded-2xl border border-progress-border bg-progress-soft/60 p-4 space-y-3 text-center">
                  <div className="w-10 h-10 rounded-full bg-progress text-on-progress mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-progress-ink">
                      Ticket Logged · {submittedTicketId}
                    </div>
                    <h4 className="text-sm font-extrabold text-ink mt-1">
                      Thanks, {supportName.trim() || "there"}! Your report is saved.
                    </h4>
                    <p className="text-xs text-ink-2 mt-1 leading-relaxed">
                      We recorded your issue for <span className="font-semibold text-ink">{supportEmail}</span>
                      {attachments.length > 0
                        ? ` with ${attachments.length} attachment${attachments.length > 1 ? "s" : ""}`
                        : ""}
                      .
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <a
                      href={`mailto:support@lets-see.app?subject=${encodeURIComponent(
                        `[${submittedTicketId}] Support / Issue Report`
                      )}&body=${encodeURIComponent(
                        `Name: ${supportName || "N/A"}\nEmail: ${supportEmail}\nPhone: ${
                          supportPhone || "N/A"
                        }\n\nIssue:\n${supportIssue}`
                      )}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-subtle bg-surface hover:border-ink text-xs font-bold text-ink transition-colors"
                    >
                      <span>Open in Email App</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedTicketId(null);
                        setSupportIssue("");
                        setAttachments([]);
                      }}
                      className="flex-1 px-3 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      Submit Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSupportSubmit} className="space-y-3">
                  <div>
                    <label
                      htmlFor="support-name"
                      className="block text-xs font-bold text-ink mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="support-name"
                      type="text"
                      value={supportName}
                      onChange={(e) => setSupportNameDraft(e.target.value)}
                      placeholder="e.g., Viraj Dayal"
                      className="w-full px-3 py-2 rounded-xl border border-subtle bg-canvas text-xs font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="support-email"
                        className="block text-xs font-bold text-ink mb-1"
                      >
                        Email <span className="text-danger-ink">*</span>
                      </label>
                      <input
                        id="support-email"
                        type="email"
                        required
                        value={supportEmail}
                        onChange={(e) => {
                          setSupportEmailDraft(e.target.value);
                          setSupportError(null);
                        }}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 rounded-xl border border-subtle bg-canvas text-xs font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="support-phone"
                        className="block text-xs font-bold text-ink mb-1"
                      >
                        Phone <span className="text-ink-muted font-normal">(optional)</span>
                      </label>
                      <input
                        id="support-phone"
                        type="tel"
                        value={supportPhone}
                        onChange={(e) => setSupportPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2 rounded-xl border border-subtle bg-canvas text-xs font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="support-issue"
                      className="block text-xs font-bold text-ink mb-1"
                    >
                      Describe your issue <span className="text-danger-ink">*</span>
                    </label>
                    <textarea
                      id="support-issue"
                      rows={3}
                      required
                      value={supportIssue}
                      onChange={(e) => {
                        setSupportIssue(e.target.value);
                        setSupportError(null);
                      }}
                      placeholder="What happened, what did you expect, or what can we improve?"
                      className="w-full px-3 py-2 rounded-xl border border-subtle bg-canvas text-xs font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface resize-y"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-ink">
                        Attachments{" "}
                        <span className="text-ink-muted font-normal">
                          (screenshots, logs — max 5)
                        </span>
                      </span>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,.pdf,.txt,.log,.json"
                      onChange={handleAttachmentAdd}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-subtle bg-canvas hover:border-brand hover:bg-brand-soft/40 text-xs font-bold text-ink-2 hover:text-ink transition-colors cursor-pointer"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-brand" />
                      <span>Attach screenshots or files</span>
                    </button>

                    {attachments.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        {attachments.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border border-subtle bg-canvas text-[11px]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {file.previewUrl && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={file.previewUrl}
                                  alt={file.name}
                                  className="w-6 h-6 rounded object-cover border border-subtle shrink-0"
                                />
                              )}
                              <span className="font-semibold text-ink truncate">
                                {file.name}
                              </span>
                              <span className="font-mono text-[10px] text-ink-muted shrink-0">
                                {file.sizeKb} KB
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveAttachment(file.id)}
                              aria-label={`Remove ${file.name}`}
                              className="p-0.5 rounded hover:bg-muted text-ink-muted hover:text-danger-ink cursor-pointer shrink-0"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {supportError && (
                    <div className="text-xs font-semibold text-danger-ink bg-danger-soft border border-danger-border rounded-xl px-3 py-2">
                      {supportError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Support Report</span>
                  </button>
                </form>
              )
            ) : (
              <>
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
              </>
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
              onClick={() => {
                setActiveTab("ai");
                setOpen(true);
              }}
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
