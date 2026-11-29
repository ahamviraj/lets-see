"use client";

import { useState } from "react";
import {
  CheckSquare,
  ExternalLink,
  FolderGit2,
  Loader2,
  SlidersHorizontal,
  Square,
  X,
  Zap,
} from "lucide-react";
import type {
  AdjustPlanResponse,
  CareerPlanResponse,
  RoadmapBlock,
  StudentProfile,
} from "@/types/career";

interface RoadmapWorkspaceProps {
  profile: StudentProfile;
  plan: CareerPlanResponse;
  completedTaskIds: string[];
  liveReadinessPct: number;
  lastAdjustment: AdjustPlanResponse | null;
  onToggleTask: (taskId: string) => void;
  onApplyAdjustment: (adj: AdjustPlanResponse) => void;
}

export function RoadmapWorkspace({
  profile,
  plan,
  completedTaskIds,
  liveReadinessPct,
  lastAdjustment,
  onToggleTask,
  onApplyAdjustment,
}: RoadmapWorkspaceProps) {
  const [newHoursPerWeek, setNewHoursPerWeek] = useState(profile.hoursPerWeek);
  const [missedWeeks, setMissedWeeks] = useState(0);
  const [note, setNote] = useState("");
  const [adjusting, setAdjusting] = useState(false);
  const [adjustError, setAdjustError] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const completedSet = new Set(completedTaskIds);
  const allTasks = plan.weeks.flatMap((w) => w.tasks);
  const completedCount = allTasks.filter((t) => completedSet.has(t.id)).length;
  const progressPct =
    allTasks.length > 0
      ? Math.round((completedCount / allTasks.length) * 100)
      : 0;

  async function submitAdjustment(overrides?: {
    hours?: number;
    missed?: number;
    noteText?: string;
  }) {
    const hrs = overrides?.hours ?? newHoursPerWeek;
    const missed = overrides?.missed ?? missedWeeks;
    const msg = overrides?.noteText ?? note;

    if (overrides?.hours !== undefined) setNewHoursPerWeek(overrides.hours);
    if (overrides?.missed !== undefined) setMissedWeeks(overrides.missed);
    if (overrides?.noteText !== undefined) setNote(overrides.noteText);

    setAdjusting(true);
    setAdjustError(null);
    try {
      const res = await fetch("/api/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          currentWeeks: plan.weeks,
          completedTaskIds,
          newHoursPerWeek: hrs,
          missedWeeks: missed,
          note: msg,
        }),
      });
      if (!res.ok) {
        throw new Error(`Adjust request failed (${res.status})`);
      }
      const adj = (await res.json()) as AdjustPlanResponse;
      onApplyAdjustment(adj);
    } catch (err) {
      setAdjustError(
        err instanceof Error ? err.message : "Failed to re-balance plan"
      );
    } finally {
      setAdjusting(false);
    }
  }

  function renderAdjustPanel(isMobileDrawer = false) {
    return (
      <div
        className={`rounded-2xl p-5 space-y-4 ${
          isMobileDrawer
            ? "bg-white"
            : "bg-[#FFFBEB] border-2 border-[#D97706] shadow-xs"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-[#111827] flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#D97706]" />
            <span>Adjust My Plan</span>
          </h3>
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileSheetOpen(false)}
              className="p-1.5 rounded-lg border border-[#E5DFD3] text-[#111827]"
              aria-label="Close Adjust My Plan drawer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
              ADAPTIVE
            </span>
          )}
        </div>

        <p className="text-xs text-[#78350F] leading-relaxed">
          Schedule changed or missed a week? Re-balance remaining tasks while keeping your {completedCount} completed checkmarks.
        </p>

        {/* One-Click Presets */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            disabled={adjusting}
            onClick={() =>
              void submitAdjustment({
                missed: 2,
                hours: newHoursPerWeek,
                noteText: "I missed two weeks — compress and prioritize high-impact topics",
              })
            }
            className="px-2.5 py-1.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white font-mono text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            I missed 2 weeks
          </button>

          <button
            type="button"
            disabled={adjusting}
            onClick={() =>
              void submitAdjustment({
                hours: 6,
                missed: 0,
                noteText: "Drop weekly pace to 6 hrs/week due to college exams",
              })
            }
            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E5DFD3] hover:border-[#111827] text-[#111827] font-mono text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            Drop to 6 hrs/wk
          </button>

          <button
            type="button"
            disabled={adjusting}
            onClick={() =>
              void submitAdjustment({
                hours: 15,
                missed: 0,
                noteText: "Boost pace to 15 hrs/week and accelerate projects",
              })
            }
            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E5DFD3] hover:border-[#111827] text-[#111827] font-mono text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
          >
            Boost to 15 hrs/wk
          </button>
        </div>

        {/* Fine Controls */}
        <div className="space-y-3 bg-white border border-[#FDE68A] rounded-xl p-3">
          <div>
            <div className="flex justify-between text-xs font-bold mb-1">
              <span>New Weekly Hours</span>
              <span className="font-mono text-[#D97706]">{newHoursPerWeek} hrs/wk</span>
            </div>
            <input
              type="range"
              min={3}
              max={30}
              value={newHoursPerWeek}
              onChange={(e) => setNewHoursPerWeek(Number(e.target.value))}
              className="w-full accent-[#D97706] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span>Missed Weeks</span>
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((wk) => (
                <button
                  key={wk}
                  type="button"
                  onClick={() => setMissedWeeks(wk)}
                  className={`font-mono px-2.5 py-1 rounded-md border text-[11px] cursor-pointer ${
                    missedWeeks === wk
                      ? "bg-[#111827] text-white border-[#111827]"
                      : "bg-[#FAF8F5] text-[#4B5563] border-[#E5DFD3]"
                  }`}
                >
                  {wk}w
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note (e.g., Skip HTML basics)"
            className="w-full px-3 py-2 rounded-lg border border-[#E5DFD3] bg-[#FAF8F5] text-xs font-medium text-[#111827] focus:outline-none focus:border-[#D97706] focus:bg-white"
          />

          <button
            type="button"
            disabled={adjusting}
            onClick={() => void submitAdjustment()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-60"
          >
            {adjusting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Re-balancing Roadmap...</span>
              </>
            ) : (
              <>
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Re-balance Remaining Weeks</span>
              </>
            )}
          </button>
        </div>

        {adjustError && (
          <div className="text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2] p-2.5 rounded-lg">
            {adjustError}
          </div>
        )}

        {/* Diff Banner */}
        {lastAdjustment && (
          <div className="bg-white border border-[#FDE68A] rounded-xl p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold uppercase text-[#D97706]">
                What Changed &amp; Why
              </span>
              <span className="font-mono text-[10px] text-[#6B7280]">
                {lastAdjustment.source === "fallback"
                  ? "FALLBACK"
                  : (lastAdjustment.modelUsed ?? "GEMINI").toUpperCase()}
              </span>
            </div>
            <p className="text-xs font-bold text-[#111827] leading-snug">
              {lastAdjustment.summaryOfChanges}
            </p>
            <p className="text-xs text-[#4B5563] leading-snug">
              {lastAdjustment.why}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="space-y-5">
      {/* Stage 3 Top Progress Bar */}
      <div className="bg-white border border-[#E5DFD3] rounded-2xl px-4 py-3.5 sm:px-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
            03 · What do I do next?
          </span>

          <div className="flex items-center gap-2.5">
            <span className="text-xs sm:text-sm font-extrabold text-[#111827]">
              Progress: {completedCount} / {allTasks.length} Tasks ({progressPct}%)
            </span>
            <div className="w-28 sm:w-40 h-2 bg-[#F3EFE6] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0F766E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <span className="font-mono text-xs font-bold text-[#0F766E]">
            Readiness: {plan.readinessPct}% &rarr; {liveReadinessPct}%
          </span>
        </div>

        {/* Mobile Adjust Trigger */}
        <button
          type="button"
          onClick={() => setMobileSheetOpen(true)}
          className="lg:hidden inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-extrabold cursor-pointer self-start"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Adjust My Plan</span>
        </button>
      </div>

      {/* Main 2-Col Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Weekly Roadmap Blocks */}
        <div className="lg:col-span-8 space-y-4">
          {plan.weeks.map((block: RoadmapBlock, idx: number) => {
            const doneInBlock = block.tasks.filter((t) =>
              completedSet.has(t.id)
            ).length;
            const isBlockComplete =
              block.tasks.length > 0 && doneInBlock === block.tasks.length;
            const isActiveBlock =
              !isBlockComplete &&
              (idx === 0 ||
                plan.weeks[idx - 1].tasks.every((t) => completedSet.has(t.id)));

            const borderAccent = isBlockComplete
              ? "border-l-4 border-l-[#0F766E]"
              : isActiveBlock
              ? "border-l-4 border-l-[#D97706]"
              : "border-l-4 border-l-[#E5DFD3]";

            return (
              <div
                key={block.id}
                className={`bg-white border border-[#E5DFD3] ${borderAccent} rounded-2xl p-5 shadow-xs space-y-3.5`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-md ${
                          isBlockComplete
                            ? "bg-[#CCFBF1] text-[#0F766E]"
                            : isActiveBlock
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#F3F4F6] text-[#4B5563]"
                        }`}
                      >
                        {block.range} ·{" "}
                        {isBlockComplete
                          ? "COMPLETED"
                          : `${doneInBlock}/${block.tasks.length} DONE`}
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-[#111827]">
                      {block.focus}
                    </h3>
                  </div>

                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E5DFD3] text-[#111827] shrink-0">
                    {block.hoursPerWeek} hrs/wk · {block.totalHours}h total
                  </span>
                </div>

                {/* Tasks */}
                <div className="space-y-2">
                  {block.tasks.map((task) => {
                    const checked = completedSet.has(task.id);
                    return (
                      <div
                        key={task.id}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border transition-colors ${
                          checked
                            ? "bg-[#F0FDFA] border-[#99F6E4]"
                            : "bg-[#FAF8F5] border-[#E5DFD3] hover:border-[#D97706]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-pressed={checked}
                          className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5" />
                          )}
                          <span
                            className={`text-xs sm:text-sm leading-snug ${
                              checked
                                ? "line-through text-[#6B7280]"
                                : "font-semibold text-[#111827]"
                            }`}
                          >
                            {task.title}
                          </span>
                        </button>

                        <div className="flex items-center gap-2.5 pl-6 sm:pl-0 shrink-0">
                          <span className="font-mono text-[11px] font-bold text-[#D97706]">
                            {task.estimatedHours}h
                          </span>
                          <a
                            href={task.resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-[11px] font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1"
                          >
                            <span>{task.resourceLabel}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Milestone */}
                <div className="pt-2 border-t border-[#F3EFE6] text-xs text-[#374151]">
                  <span className="font-bold text-[#111827]">Milestone: </span>
                  {block.milestone}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Desktop Adjust Panel + Portfolio Projects */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="hidden lg:block">{renderAdjustPanel(false)}</div>

          {/* Portfolio Projects */}
          <div className="bg-white border border-[#E5DFD3] rounded-2xl p-5 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111827] flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[#0F766E]" />
                <span>Portfolio Projects</span>
              </h3>
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E]">
                {plan.projects.length} PROJECTS
              </span>
            </div>

            <div className="space-y-3">
              {plan.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E5DFD3] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <strong className="text-sm text-[#111827] leading-snug">
                      {proj.title}
                    </strong>
                    <span
                      className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                        proj.level === "Beginner"
                          ? "bg-[#CCFBF1] text-[#0F766E]"
                          : proj.level === "Intermediate"
                          ? "bg-[#FEF3C7] text-[#B45309]"
                          : "bg-[#111827] text-white"
                      }`}
                    >
                      {proj.level.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5563] leading-snug">
                    {proj.summary}
                  </p>
                  <ul className="space-y-1 pt-1">
                    {proj.milestones.map((m, idx) => (
                      <li
                        key={idx}
                        className="text-[11.5px] text-[#374151] flex items-start gap-1.5"
                      >
                        <span className="font-mono text-[#D97706] font-bold">
                          {idx + 1}.
                        </span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Sheet for Adjust My Plan */}
      {mobileSheetOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            {renderAdjustPanel(true)}
          </div>
        </div>
      )}
    </section>
  );
}
