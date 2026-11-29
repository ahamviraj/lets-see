"use client";

import { useEffect } from "react";
import { AlertTriangle, BookmarkPlus, Cloud, RefreshCw, X } from "lucide-react";

interface PersonaSwitchModalProps {
  open: boolean;
  currentRoleLabel: string;
  currentTaskSummary: string;
  targetLabel: string;
  isSignedIn: boolean;
  onSaveAndSwitch: () => void;
  onDiscardAndSwitch: () => void;
  onCancel: () => void;
}

export function PersonaSwitchModal({
  open,
  currentRoleLabel,
  currentTaskSummary,
  targetLabel,
  isSignedIn,
  onSaveAndSwitch,
  onDiscardAndSwitch,
  onCancel,
}: PersonaSwitchModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Confirm switching persona"
        onClick={(e) => e.stopPropagation()}
        className="animate-scale-in w-full max-w-md bg-surface border border-subtle rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-subtle bg-brand-soft/65 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand text-on-brand flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-ink leading-tight">
                Switch Persona?
              </h2>
              <p className="font-mono text-[10.5px] font-bold text-brand-ink">
                Current workspace will be replaced
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel switch"
            className="p-1.5 rounded-xl border border-subtle bg-surface hover:border-ink text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-ink-2 leading-relaxed">
            Switching to <strong className="text-ink">{targetLabel}</strong>{" "}
            replaces your active workspace (
            <strong className="text-ink">{currentRoleLabel}</strong> ·{" "}
            <span className="font-mono text-xs">{currentTaskSummary}</span>).
          </p>

          {isSignedIn && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-progress-soft/75 border border-progress-border text-xs font-semibold text-progress-ink">
              <Cloud className="w-4 h-4 shrink-0" />
              <span>
                Saving adds this persona to your tab &amp; syncs directly to Supabase Cloud.
              </span>
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={onSaveAndSwitch}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
            >
              <BookmarkPlus className="w-4 h-4" />
              <span>Save Current Persona &amp; Switch</span>
            </button>

            <button
              type="button"
              onClick={onDiscardAndSwitch}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-danger-border bg-danger-soft/60 hover:bg-danger-soft text-danger-ink text-xs font-extrabold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Discard Current &amp; Switch</span>
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="w-full py-2 rounded-xl border border-subtle bg-canvas hover:border-ink text-xs font-bold text-ink-2 hover:text-ink transition-colors cursor-pointer"
            >
              Keep Current Persona
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
