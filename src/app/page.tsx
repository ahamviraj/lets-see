"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import type {
  DemoPersona,
  ExploreResponse,
  ExploreRoleRecommendation,
  JourneyStage,
  QuizCalibrationSummary,
  StudentProfile,
} from "@/types/career";
import { getProfileRoleLabel } from "@/data/roles";
import { Navbar } from "@/components/Navbar";
import { OnboardingForm } from "@/components/OnboardingForm";
import { ProfilePill } from "@/components/ProfilePill";
import { CareerExplorer } from "@/components/CareerExplorer";
import { MicroQuiz } from "@/components/MicroQuiz";

const STORAGE_KEY = "lets-see:workspace:v2";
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
  exploreData: ExploreResponse | null;
  calibration: QuizCalibrationSummary | null;
  readyForAnalysis: boolean;
}

const DEFAULT_WORKSPACE: PersistedWorkspace = {
  profile: DEFAULT_PROFILE,
  isProfileCollapsed: false,
  activePersonaId: null,
  activeStage: 1,
  unlockedStage: 1,
  exploreData: null,
  calibration: null,
  readyForAnalysis: false,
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
      exploreData: parsed.exploreData ?? null,
      calibration: parsed.calibration ?? null,
      readyForAnalysis: parsed.readyForAnalysis ?? false,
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

  const [exploreLoading, setExploreLoading] = useState(false);
  const [exploreError, setExploreError] = useState<string | null>(null);

  const stageSectionRef = useRef<HTMLDivElement>(null);

  const {
    profile,
    isProfileCollapsed,
    activePersonaId,
    activeStage,
    unlockedStage,
    exploreData,
    calibration,
    readyForAnalysis,
  } = workspace;

  function updateWorkspace(patch: Partial<PersistedWorkspace>) {
    writeWorkspace({ ...workspace, ...patch });
  }

  function scrollToStageSection() {
    setTimeout(() => {
      stageSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  }

  async function runCareerExplore(targetProfile: StudentProfile) {
    setExploreLoading(true);
    setExploreError(null);
    try {
      const res = await fetch("/api/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          education: targetProfile.education,
          year: targetProfile.year,
          interests: targetProfile.interests,
          skills: targetProfile.skills,
          hoursPerWeek: targetProfile.hoursPerWeek,
          timelineWeeks: targetProfile.timelineWeeks,
        }),
      });
      if (!res.ok) {
        throw new Error(`Explore request failed (${res.status})`);
      }
      const data = (await res.json()) as ExploreResponse;
      writeWorkspace({
        ...getWorkspaceSnapshot(),
        exploreData: data,
      });
    } catch (err) {
      setExploreError(
        err instanceof Error ? err.message : "Failed to load career recommendations"
      );
    } finally {
      setExploreLoading(false);
    }
  }

  function handleProfileChange(next: StudentProfile) {
    updateWorkspace({ profile: next, activePersonaId: null });
  }

  function handleLoadPersona(persona: DemoPersona) {
    setExploreError(null);
    setExploreLoading(false);
    writeWorkspace({
      profile: persona.profile,
      activePersonaId: persona.id,
      isProfileCollapsed: false,
      activeStage: 1,
      unlockedStage: 1,
      exploreData: null,
      calibration: null,
      readyForAnalysis: false,
    });
  }

  function handleSubmitOnboarding(submitted: StudentProfile) {
    const isCustom = submitted.targetRoleMode === "custom";
    const isNotSure = submitted.targetRoleMode === "not-sure";

    writeWorkspace({
      profile: submitted,
      isProfileCollapsed: true,
      activePersonaId: workspace.activePersonaId,
      activeStage: isCustom ? 2 : 1,
      unlockedStage: isCustom ? 2 : 1,
      exploreData: isNotSure ? workspace.exploreData : null,
      calibration: null,
      readyForAnalysis: isCustom,
    });

    if (isNotSure) {
      void runCareerExplore(submitted);
    }
    scrollToStageSection();
  }

  function handleSelectExploredRole(rec: ExploreRoleRecommendation) {
    const isCustom = rec.roleId === "custom";
    const nextProfile: StudentProfile =
      rec.roleId === "custom"
        ? {
            ...profile,
            targetRoleMode: "custom",
            targetRoleId: undefined,
            customRole: rec.title,
          }
        : {
            ...profile,
            targetRoleMode: "curated",
            targetRoleId: rec.roleId,
            customRole: "",
          };

    writeWorkspace({
      ...workspace,
      profile: nextProfile,
      isProfileCollapsed: true,
      activeStage: isCustom ? 2 : 1,
      unlockedStage: isCustom ? 2 : 1,
      calibration: null,
      readyForAnalysis: isCustom,
    });
    scrollToStageSection();
  }

  function handleCompleteCalibration(summary: QuizCalibrationSummary) {
    writeWorkspace({
      ...workspace,
      calibration: summary,
    });
  }

  function handleProceedToAnalysis(summary: QuizCalibrationSummary) {
    writeWorkspace({
      ...workspace,
      calibration: summary,
      activeStage: 2,
      unlockedStage: unlockedStage < 2 ? 2 : unlockedStage,
      readyForAnalysis: true,
    });
    scrollToStageSection();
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
      scrollToStageSection();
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
            exploreData,
            calibration,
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
    a.download = "lets-see-workspace.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleReset() {
    setExploreLoading(false);
    setExploreError(null);
    cachedRaw = null;
    cachedParsed = DEFAULT_WORKSPACE;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(WORKSPACE_EVENT));
    } catch {
      // ignore
    }
  }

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

            <div ref={stageSectionRef} className="space-y-6">
              {/* Step 2: Career Explorer when "Not sure" */}
              {profile.targetRoleMode === "not-sure" && (
                <CareerExplorer
                  loading={exploreLoading}
                  data={exploreData}
                  error={exploreError}
                  hoursPerWeek={profile.hoursPerWeek}
                  onRetry={() => void runCareerExplore(profile)}
                  onSelectRole={handleSelectExploredRole}
                />
              )}

              {/* Step 3: Micro-Diagnostic Quiz when curated role selected and not yet finalized into Stage 2 */}
              {profile.targetRoleMode === "curated" &&
                profile.targetRoleId &&
                !readyForAnalysis && (
                  <MicroQuiz
                    key={profile.targetRoleId}
                    roleId={profile.targetRoleId}
                    selfSkills={profile.skills}
                    existingCalibration={calibration}
                    onCompleteCalibration={handleCompleteCalibration}
                    onProceedToAnalysis={handleProceedToAnalysis}
                  />
                )}

              {/* Stage 2 Handoff Surface (ready for Step 4-8 /api/plan) */}
              {readyForAnalysis && (
                <div className="bg-white border border-[#E5DFD3] rounded-2xl p-6 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded-md bg-[#CCFBF1] text-[#0F766E]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {profile.targetRoleMode === "custom"
                            ? "AI-generated plan, not from our curated bank · Quiz skipped"
                            : calibration?.skipped
                            ? "Steps 1–3 Ready · Using Self-Rated Baseline"
                            : `Steps 1–3 Complete · Calibrated (${calibration?.totalCorrect ?? 0}/${calibration?.totalQuestions ?? 5})`}
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-[#D97706]" />
                        <span>Target: {getProfileRoleLabel(profile)}</span>
                      </h2>
                      <p className="text-sm text-[#4B5563]">
                        {calibration?.overallWhy ||
                          `Ready to generate skill gaps, weekly roadmap (${profile.hoursPerWeek} hrs/wk × ${profile.timelineWeeks} wks), and projects via /api/plan.`}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      {profile.targetRoleMode === "curated" && (
                        <button
                          type="button"
                          onClick={() =>
                            updateWorkspace({ readyForAnalysis: false, activeStage: 1 })
                          }
                          className="px-3.5 py-2.5 rounded-xl border border-[#E5DFD3] bg-white hover:border-[#111827] text-xs font-bold text-[#111827] cursor-pointer"
                        >
                          Review Quiz
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleExpandProfile}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1F2937] text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <span>Edit Profile</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
