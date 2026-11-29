"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Cloud,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
  X,
} from "lucide-react";
import type { AuthUserProfile } from "@/types/career";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthSuccess: (user: AuthUserProfile) => void;
}

export function AuthModal({ open, onClose, onAuthSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const client = getSupabaseBrowserClient();
    if (!client) {
      setError(
        "Supabase credentials are not set yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable cloud sign-in, or continue as Guest."
      );
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || password.length < 6) {
      setError("Enter a valid email and a password of at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { data, error: signInErr } = await client.auth.signInWithPassword(
          {
            email: cleanEmail,
            password,
          }
        );
        if (signInErr) throw signInErr;
        if (data.user) {
          const metaName =
            typeof data.user.user_metadata?.display_name === "string"
              ? data.user.user_metadata.display_name
              : "";
          onAuthSuccess({
            id: data.user.id,
            email: data.user.email ?? cleanEmail,
            displayName: metaName || cleanEmail.split("@")[0] || "Student",
          });
          onClose();
        }
      } else {
        const cleanName =
          displayName.trim() || cleanEmail.split("@")[0] || "Student";
        const { data, error: signUpErr } = await client.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { display_name: cleanName },
          },
        });
        if (signUpErr) throw signUpErr;

        if (data.session && data.user) {
          onAuthSuccess({
            id: data.user.id,
            email: data.user.email ?? cleanEmail,
            displayName: cleanName,
          });
          onClose();
        } else {
          setNotice(
            "Account created! Check your inbox to confirm your email, then sign in (or disable 'Confirm email' in Supabase Auth settings for instant sign-in)."
          );
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sign in or create student account"
        onClick={(e) => e.stopPropagation()}
        className="animate-scale-in w-full max-w-md bg-surface border border-subtle rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-subtle bg-gradient-to-r from-brand-soft/65 via-surface to-progress-soft/45 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand text-on-brand flex items-center justify-center shrink-0">
              <Cloud className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-ink leading-tight">
                Sync Your Career Plan
              </h2>
              <p className="font-mono text-[10.5px] font-bold text-ink-muted">
                Powered by Supabase Auth &amp; Postgres
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in modal"
            className="p-1.5 rounded-xl border border-subtle bg-surface hover:border-ink text-ink-muted hover:text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-canvas border border-subtle">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
                setNotice(null);
              }}
              className={`py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                mode === "signin"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
                setNotice(null);
              }}
              className={`py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                mode === "signup"
                  ? "bg-surface text-ink shadow-xs"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Create Account
            </button>
          </div>

          {!configured && (
            <div className="rounded-2xl bg-brand-soft/75 border border-brand-border p-3.5 text-xs text-ink space-y-1">
              <div className="font-mono text-[10.5px] font-bold uppercase text-brand-ink">
                Supabase Setup Pending
              </div>
              <p className="text-ink-2 leading-relaxed">
                Add <code className="font-mono font-bold">NEXT_PUBLIC_SUPABASE_URL</code> &amp;{" "}
                <code className="font-mono font-bold">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
                <code className="font-mono">.env.local</code> and run{" "}
                <code className="font-mono">supabase/schema.sql</code> to enable live cloud accounts.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-bold text-ink mb-1"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g., Viraj Dayal"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-subtle bg-canvas text-xs sm:text-sm font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold text-ink mb-1"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-subtle bg-canvas text-xs sm:text-sm font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-bold text-ink mb-1"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-subtle bg-canvas text-xs sm:text-sm font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-danger-soft border border-danger-border p-3 text-xs font-semibold text-danger-ink">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="rounded-xl bg-progress-soft border border-progress-border p-3 text-xs font-semibold text-progress-ink">
                {notice}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !configured}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-50 text-on-brand text-xs sm:text-sm font-extrabold transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {mode === "signin" ? "Signing In..." : "Creating Account..."}
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {mode === "signin"
                      ? "Sign In & Sync Progress"
                      : "Create Account & Save Plan"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Frictionless Evaluator / Guest Bypass */}
          <div className="pt-3 border-t border-soft text-center space-y-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-subtle bg-canvas hover:border-ink text-xs font-bold text-ink transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand" />
              <span>Continue as Guest (No Login Required)</span>
            </button>
            <p className="text-[11px] text-ink-muted">
              Guest progress saves automatically in your browser.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
