"use client";

import { Clock, Edit3, Sparkles, UserCheck } from "lucide-react";
import type { StudentProfile } from "@/types/career";
import { getProfileRoleLabel } from "@/data/roles";

interface ProfilePillProps {
  profile: StudentProfile;
  onEdit: () => void;
}

export function ProfilePill({ profile, onEdit }: ProfilePillProps) {
  const roleLabel = getProfileRoleLabel(profile);
  const isCustom = profile.targetRoleMode === "custom";
  const isNotSure = profile.targetRoleMode === "not-sure";

  return (
    <section
      aria-label="Submitted student profile summary"
      className="bg-white border border-[#E5DFD3] rounded-2xl px-4 py-3.5 sm:px-5 shadow-xs"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {isCustom ? (
            <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
              AI-generated plan, not from our curated bank
            </span>
          ) : isNotSure ? (
            <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Career Explorer Mode
            </span>
          ) : (
            <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] inline-flex items-center gap-1">
              <UserCheck className="w-3 h-3" />
              Profile Ready
            </span>
          )}

          <span className="text-sm font-extrabold text-[#111827]">
            {profile.education} · {profile.year}
          </span>

          <span className="hidden sm:inline text-[#D1D5DB]">|</span>

          <span className="text-sm font-bold text-[#0F766E]">
            Target: {roleLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E5DFD3] text-[#111827] inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#D97706]" />
            {profile.hoursPerWeek} hrs/wk · {profile.timelineWeeks} wks
          </span>

          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E5DFD3] bg-white hover:border-[#111827] text-xs font-bold text-[#111827] transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* Compact Skills & Interests Row */}
      <div className="mt-2.5 pt-2.5 border-t border-[#F3EFE6] flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[10.5px] font-bold uppercase text-[#6B7280] mr-1">
          Self-Rated Skills:
        </span>
        {profile.skills.length > 0 ? (
          profile.skills.map((skill) => (
            <span
              key={skill.name}
              className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#FAF8F5] border border-[#E5DFD3] text-[#111827]"
            >
              {skill.name}{" "}
              <span className="font-mono text-[10.5px] text-[#D97706]">
                ({skill.level})
              </span>
            </span>
          ))
        ) : (
          <span className="text-xs text-[#6B7280]">None listed yet</span>
        )}
      </div>
    </section>
  );
}
