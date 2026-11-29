"use client";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cloud,
  Download,
  Edit3,
  ExternalLink,
  HardDrive,
  LogIn,
  LogOut,
  Sparkles,
  Target,
} from "lucide-react";
import type {
  AuthUserProfile,
  CareerPlanResponse,
  DemoPersona,
  JourneyStage,
  QuizCalibrationSummary,
  StudentProfile,
} from "@/types/career";
import { DEMO_PERSONAS, getProfileRoleLabel } from "@/data/roles";
import { useAppTheme } from "@/lib/theme";

interface UserDashboardProps {
  user: AuthUserProfile | null;
  cloudSyncedAt: string | null;
  cloudSyncing: boolean;
  profile: StudentProfile;
  plan: CareerPlanResponse | null;
  calibration: QuizCalibrationSummary | null;
  completedTaskIds: string[];
  liveReadinessPct: number;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onGoToStage: (stage: JourneyStage) => void;
  onEditProfile: () => void;
  onLoadPersona: (persona: DemoPersona) => void;
  onExportJson: () => void;
}

export function UserDashboard({
  user,
  cloudSyncedAt,
  cloudSyncing,
  profile,
  plan,
  calibration,
  completedTaskIds,
  liveReadinessPct,
  onOpenAuth,
  onSignOut,
  onGoToStage,
  onEditProfile,
  onLoadPersona,
  onExportJson,
}: UserDashboardProps) {
  const { themes, theme } = useAppTheme();
  const activeThemeMeta = themes.find((t) => t.id === theme) ?? themes[0];

  const roleLabel = getProfileRoleLabel(profile);
  const allTasks = plan ? plan.weeks.flatMap((w) => w.tasks) : [];
  const completedSet = new Set(completedTaskIds);
  const completedTasks = allTasks.filter((t) => completedSet.has(t.id));
  const completedCount = completedTasks.length;
  const hoursCompleted = completedTasks.reduce(
    (sum, t) => sum + t.estimatedHours,
    0
  );
  const totalBudget = profile.hoursPerWeek * profile.timelineWeeks;
  const taskPct =
    allTasks.length > 0
      ? Math.round((completedCount / allTasks.length) * 100)
      : 0;

  const displayName = user?.displayName || "Guest Explorer";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const r = 34;
  const circumference = 2 * Math.PI * r;
  const filled = (Math.min(100, liveReadinessPct) / 100) * circumference;

  return (
    <section className="animate-fade-up space-y-6">
      {/* 1. Personalized Welcome & Account Status Card */}
      <div className="bg-surface border border-subtle rounded-3xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-brand text-on-brand font-extrabold text-xl flex items-center justify-center shrink-0 shadow-xs">
            {initials || "G"}
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
                {user ? `Welcome back, ${displayName}` : "Your Career Dashboard"}
              </h1>

              {user ? (
                <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase px-2.5 py-0.5 rounded-md bg-progress-soft text-progress-ink border border-progress-border">
                  <Cloud className="w-3 h-3" />
                  {cloudSyncing
                    ? "Syncing..."
                    : cloudSyncedAt
                    ? "Cloud Synced · Supabase"
                    : "Supabase Connected"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase px-2.5 py-0.5 rounded-md bg-brand-soft text-brand-ink border border-brand-border">
                  <HardDrive className="w-3 h-3" />
                  Guest Mode · Local Storage
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-ink-2">
              {user ? `${user.email} · ` : ""}
              {profile.education.trim()
                ? `${profile.education} (${profile.year})`
                : "No baseline submitted yet — start Step 1 or pick a demo persona"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-canvas hover:border-ink text-xs font-bold text-ink transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Baseline</span>
          </button>

          {profile.education.trim() && (
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-canvas hover:border-ink text-xs font-bold text-ink transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-surface hover:border-danger-border hover:text-danger-ink text-xs font-bold text-ink-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-extrabold transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In / Sync Cloud</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* KPI 1: Readiness */}
        <div className="hover-lift bg-surface border border-subtle rounded-2xl p-5 shadow-xs flex items-center gap-4">
          <svg width="84" height="84" viewBox="0 0 84 84" className="shrink-0">
            <circle
              cx="42"
              cy="42"
              r={r}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth="8"
            />
            <circle
              cx="42"
              cy="42"
              r={r}
              fill="none"
              stroke="var(--accent-secondary)"
              strokeWidth="8"
              strokeDasharray={`${filled} ${circumference - filled}`}
              strokeDashoffset={circumference / 4}
              strokeLinecap="round"
            />
            <text
              x="42"
              y="46"
              textAnchor="middle"
              className="font-mono font-bold"
              fill="var(--text-primary)"
              fontSize="14"
              fontWeight="800"
            >
              {plan ? `${liveReadinessPct}%` : "—"}
            </text>
          </svg>
          <div className="min-w-0">
            <div className="font-mono text-[10.5px] font-bold uppercase text-ink-muted">
              Role Readiness
            </div>
            <div className="text-base font-extrabold text-ink truncate">
              {plan ? plan.roleTitle : roleLabel}
            </div>
            <div className="text-xs text-ink-2 mt-0.5">
              {calibration && !calibration.skipped
                ? `Quiz calibrated (${calibration.totalCorrect}/${calibration.totalQuestions})`
                : plan
                ? "Based on self-ratings"
                : "Run diagnostic to compute"}
            </div>
          </div>
        </div>

        {/* KPI 2: Execution Progress */}
        <div className="hover-lift bg-surface border border-subtle rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] font-bold uppercase text-ink-muted">
              Roadmap Execution
            </span>
            <span className="font-mono text-xs font-bold text-progress-ink">
              {taskPct}%
            </span>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-ink">
              {plan ? `${completedCount} / ${allTasks.length} Tasks` : "0 Tasks"}
            </div>
            <p className="text-xs text-ink-2 mt-0.5">
              {hoursCompleted}h completed of {totalBudget}h planned budget
            </p>
          </div>
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-progress transition-all duration-300"
              style={{ width: `${taskPct}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Time Budget & Active Theme */}
        <div className="hover-lift bg-surface border border-subtle rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] font-bold uppercase text-ink-muted">
              Schedule &amp; Workspace
            </span>
            <Clock className="w-4 h-4 text-brand" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-ink">
              {profile.hoursPerWeek} hrs/wk
            </div>
            <p className="text-xs text-ink-2 mt-0.5">
              {profile.timelineWeeks}-week horizon · Theme: {activeThemeMeta.shortName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onGoToStage(plan ? 3 : 1)}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-ink hover:underline cursor-pointer w-fit"
          >
            <span>{plan ? "Open Weekly Roadmap" : "Complete Step 1 Baseline"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3. Main Focus + Skill Snapshot */}
      {plan ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Tomorrow's Action Focus */}
          <div className="lg:col-span-7 bg-gradient-to-br from-surface to-brand-soft/60 border-2 border-brand rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-brand-soft text-brand-ink border border-brand-border inline-flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-brand" />
                Next Recommended Action · {plan.tomorrowAction.estimatedMinutes} min
              </span>
              <h2 className="text-xl font-extrabold text-ink">
                {plan.tomorrowAction.title}
              </h2>
              <p className="text-sm text-ink-2 leading-relaxed">
                {plan.tomorrowAction.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-brand-border/60">
              <a
                href={plan.tomorrowAction.resourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs font-bold text-progress-ink hover:underline inline-flex items-center gap-1.5"
              >
                <span>{plan.tomorrowAction.resourceLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onGoToStage(2)}
                  className="px-3.5 py-2 rounded-xl border border-subtle bg-surface hover:border-ink text-xs font-bold text-ink cursor-pointer"
                >
                  View Skill Gaps
                </button>
                <button
                  type="button"
                  onClick={() => onGoToStage(3)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs font-extrabold cursor-pointer"
                >
                  <span>Continue Roadmap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Calibrated Skill Snapshot */}
          <div className="lg:col-span-5 bg-surface border border-subtle rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-progress" />
                <span>Skill Gap Snapshot</span>
              </h2>
              <span className="font-mono text-[10.5px] font-bold text-ink-muted">
                {plan.skillsHave.length} Have · {plan.skillsPartial.length} Partial ·{" "}
                {plan.skillsMissing.length} Gaps
              </span>
            </div>

            <div className="space-y-3">
              {plan.skillsHave.length > 0 && (
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase text-progress-ink mb-1.5">
                    Verified / Have
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {plan.skillsHave.map((s) => (
                      <span
                        key={s.name}
                        className="text-xs font-bold px-2.5 py-1 rounded-lg bg-progress-soft text-progress-ink border border-progress-border"
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {plan.skillsMissing.length > 0 && (
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase text-brand-ink mb-1.5">
                    Top Priority Gaps
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {plan.skillsMissing.slice(0, 5).map((s) => (
                      <span
                        key={s.name}
                        className="text-xs font-bold px-2.5 py-1 rounded-lg bg-canvas text-ink border border-subtle"
                      >
                        #{s.priorityRank} {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Empty Dashboard State -> Quick Start or 1-Click Demo Personas */
        <div className="bg-surface border border-subtle rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-brand-soft text-brand-ink border border-brand-border">
              <Sparkles className="w-3.5 h-3.5 text-brand" />
              Ready to Personalize Your Dashboard
            </div>
            <h2 className="text-xl font-extrabold text-ink">
              Complete your Step 1 baseline to populate live readiness &amp; weekly tasks.
            </h2>
            <p className="text-sm text-ink-2">
              Fill out your education, weekly hours, and skills — or load any brief persona in 1 click to preview the full dashboard.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={onEditProfile}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              <span>Go to Step 1</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {DEMO_PERSONAS.map((persona) => (
              <button
                key={persona.id}
                type="button"
                onClick={() => onLoadPersona(persona)}
                className="px-3 py-2.5 rounded-xl border border-subtle bg-canvas hover:border-brand text-xs font-bold text-ink cursor-pointer"
              >
                {persona.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
