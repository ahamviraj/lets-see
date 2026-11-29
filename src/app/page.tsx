"use client";

import { useRef, useSyncExternalStore } from "react";
import { ArrowRight, CheckCircle2, Compass, Sparkles } from "lucide-react";
import type { DemoPersona, JourneyStage, StudentProfile } from "@/types/career";
import { getProfileRoleLabel } from "@/data/roles";
import { Navbar } from "@/components/Navbar";
import { OnboardingForm } from "@/components/OnboardingForm";
import { ProfilePill } from "@/components/ProfilePill";

const STORAGE_KEY = "lets-see:workspace:v1";
const WORKSPACE_EVENT = "lets-see:workspace-change";

const DEFAULT_PROFILE: StudentProfile = {
  education: "",
  year: "2nd Year",
  interests: ["Artificial Intelligence", "Problem Solving"],
  skills: [],
  hoursPerWeek: 10,
  timelineWeeks: 12,
  targetRoleMode: "curated",
  targetRoleId: "ai-ml-engineer",
  customRole: "",
};

interface PersistedWorkspace {
  profile: StudentProfile;
  isProfileCollapsed: boolean;
  activePersonaId: string | null;
  activeStage: JourneyStage;
  unlockedStage: JourneyStage;
}

const DEFAULT_WORKSPACE: PersistedWorkspace = {
  profile: DEFAULT_PROFILE,
  isProfileCollapsed: false,
  activePersonaId: null,
  activeStage: 1,
  unlockedStage: 1,
};

let cachedRaw: string | null = null;
let cachedParsed: PersistedWorkspace = DEFAULT_WORKSPACE;

function getWorkspaceSnapshot(): PersistedWorkspace {
  if (typeof window === "undefined") return DEFAULT_WORKSPACE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = DEFAULT_WORKSPACE;
      return DEFAULT_WORKSPACE;
    }
    if (raw === cachedRaw) return cachedParsed;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    cachedRaw = raw;
    cachedParsed = {
      profile: parsed.profile ?? DEFAULT_PROFILE,
      isProfileCollapsed: parsed.isProfileCollapsed ?? false,
      activePersonaId: parsed.activePersonaId ?? null,
      activeStage: parsed.activeStage ?? 1,
      unlockedStage: parsed.unlockedStage ?? 1,
    };
    return cachedParsed;
  } catch {
    return DEFAULT_WORKSPACE;
  }
}

function getServerWorkspaceSnapshot(): PersistedWorkspace {
  return DEFAULT_WORKSPACE;
}

function subscribeWorkspace(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(WORKSPACE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(WORKSPACE_EVENT, handler);
  };
}

function writeWorkspace(next: PersistedWorkspace) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedParsed = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(WORKSPACE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export default function Home() {
  const workspace = useSyncExternalStore(
    subscribeWorkspace,
    getWorkspaceSnapshot,
    getServerWorkspaceSnapshot
  );

  const stageSectionRef = useRef<HTMLDivElement>(null);

  const {
    profile,
    isProfileCollapsed,
    activePersonaId,
    activeStage,
    unlockedStage,
  } = workspace;

  function updateWorkspace(patch: Partial<PersistedWorkspace>) {
    writeWorkspace({ ...workspace, ...patch });
  }

  function handleProfileChange(next: StudentProfile) {
    updateWorkspace({ profile: next, activePersonaId: null });
  }

  function handleLoadPersona(persona: DemoPersona) {
    writeWorkspace({
      profile: persona.profile,
      activePersonaId: persona.id,
      isProfileCollapsed: false,
      activeStage: 1,
      unlockedStage: 1,
    });
  }

  function handleSubmitOnboarding(submitted: StudentProfile) {
    updateWorkspace({
      profile: submitted,
      isProfileCollapsed: true,
      unlockedStage: unlockedStage < 2 ? 2 : unlockedStage,
      activeStage: 1,
    });
    setTimeout(() => {
      stageSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  }

  function handleExpandProfile() {
    updateWorkspace({ isProfileCollapsed: false, activeStage: 1 });
  }

  function handleSelectStage(stage: JourneyStage) {
    if (stage === 1) {
      updateWorkspace({ activeStage: 1, isProfileCollapsed: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      updateWorkspace({ activeStage: stage, isProfileCollapsed: true });
      stageSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  function handleExportJson() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            product: "Let's See",
            profile,
          },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lets-see-profile.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleReset() {
    cachedRaw = null;
    cachedParsed = DEFAULT_WORKSPACE;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(WORKSPACE_EVENT));
    } catch {
      // ignore
    }
  }

  const nextActionHint =
    profile.targetRoleMode === "not-sure"
      ? `Next step ready: AI Career Discovery (/api/explore) will rank 2–3 matching paths for ${profile.education} (${profile.year}).`
      : profile.targetRoleMode === "custom"
      ? `Next step ready: Custom Role Gap & Roadmap (/api/plan) for "${getProfileRoleLabel(profile)}" (quiz skipped transparently).`
      : `Next step ready: 5-Question Micro-Diagnostic Quiz for ${getProfileRoleLabel(profile)} to calibrate your self-rated skills.`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar
        activeStage={activeStage}
        unlockedStage={unlockedStage}
        onSelectStage={handleSelectStage}
        activePersonaId={activePersonaId}
        onLoadPersona={handleLoadPersona}
        onExportJson={handleExportJson}
        onReset={handleReset}
        canExport={Boolean(profile.education.trim())}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {!isProfileCollapsed ? (
          <OnboardingForm
            profile={profile}
            activePersonaId={activePersonaId}
            onChange={handleProfileChange}
            onLoadPersona={handleLoadPersona}
            onSubmit={handleSubmitOnboarding}
          />
        ) : (
          <>
            <ProfilePill profile={profile} onEdit={handleExpandProfile} />

            {/* Handoff Surface for Next Build Steps (Steps 2-8) */}
            <div
              ref={stageSectionRef}
              className="bg-white border border-[#E5DFD3] rounded-2xl p-6 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#CCFBF1] text-[#0F766E]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Step 1 Complete · Profile Saved</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
                    {profile.targetRoleMode === "not-sure" ? (
                      <Compass className="w-5 h-5 text-[#0F766E]" />
                    ) : (
                      <Sparkles className="w-5 h-5 text-[#D97706]" />
                    )}
                    <span>{getProfileRoleLabel(profile)}</span>
                  </h2>
                  <p className="text-sm text-[#4B5563]">{nextActionHint}</p>
                </div>

                <button
                  type="button"
                  onClick={handleExpandProfile}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1F2937] text-white text-xs sm:text-sm font-bold shrink-0 cursor-pointer"
                >
                  <span>Edit Inputs</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
