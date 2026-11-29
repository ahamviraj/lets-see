"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LogIn } from "lucide-react";
import type {
  AdjustPlanResponse,
  AuthUserProfile,
  CareerPlanResponse,
  CompanionActionType,
  CuratedRoleId,
  DemoPersona,
  ExploreResponse,
  ExploreRoleRecommendation,
  JourneyStage,
  QuizCalibrationSummary,
  SavedUserPersona,
  StudentProfile,
} from "@/types/career";
import { Navbar } from "@/components/Navbar";
import { OnboardingForm } from "@/components/OnboardingForm";
import { ProfilePill } from "@/components/ProfilePill";
import { CareerExplorer } from "@/components/CareerExplorer";
import { MicroQuiz } from "@/components/MicroQuiz";
import { SkillGapView } from "@/components/SkillGapView";
import { RoadmapWorkspace } from "@/components/RoadmapWorkspace";
import { LandingHero } from "@/components/LandingHero";
import { HowItWorks } from "@/components/HowItWorks";
import { BentoCapabilities } from "@/components/BentoCapabilities";
import { CuratedTracksPreview } from "@/components/CuratedTracksPreview";
import { AboutAuthor } from "@/components/AboutAuthor";
import { HomeFaq } from "@/components/HomeFaq";
import { LandingFooter } from "@/components/LandingFooter";
import { ResumeBanner } from "@/components/ResumeBanner";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { BrandLogoMark } from "@/components/BrandLogoMark";
import {
  FloatingAICompanion,
  type CompanionTab,
} from "@/components/FloatingAICompanion";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { AuthModal } from "@/components/AuthModal";
import { UserDashboard } from "@/components/UserDashboard";
import { PersonaSwitchModal } from "@/components/PersonaSwitchModal";
import { DEMO_PERSONAS, getProfileRoleLabel } from "@/data/roles";
import {
  fetchCloudWorkspace,
  getSupabaseBrowserClient,
  saveCloudWorkspace,
} from "@/lib/supabase";
import { applyTheme, isValidThemeId, useAppTheme } from "@/lib/theme";

// Upgraded to v4 to avoid stale v3 shape (view field added)
const STORAGE_KEY = "lets-see:workspace:v4";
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

type ViewMode = "landing" | "workspace";

interface PersistedWorkspace {
  view: ViewMode;
  profile: StudentProfile;
  isProfileCollapsed: boolean;
  activePersonaId: string | null;
  savedPersonas: SavedUserPersona[];
  activeStage: JourneyStage;
  unlockedStage: JourneyStage;
  exploreData: ExploreResponse | null;
  calibration: QuizCalibrationSummary | null;
  plan: CareerPlanResponse | null;
  completedTaskIds: string[];
  lastAdjustment: AdjustPlanResponse | null;
  showPlanSections: boolean;
}

const DEFAULT_WORKSPACE: PersistedWorkspace = {
  view: "landing",
  profile: DEFAULT_PROFILE,
  isProfileCollapsed: false,
  activePersonaId: null,
  savedPersonas: [],
  activeStage: 1,
  unlockedStage: 1,
  exploreData: null,
  calibration: null,
  plan: null,
  completedTaskIds: [],
  lastAdjustment: null,
  showPlanSections: false,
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
      view: parsed.view ?? "landing",
      profile: parsed.profile ?? DEFAULT_PROFILE,
      isProfileCollapsed: parsed.isProfileCollapsed ?? false,
      activePersonaId: parsed.activePersonaId ?? null,
      savedPersonas: parsed.savedPersonas ?? [],
      activeStage: parsed.activeStage ?? 1,
      unlockedStage: parsed.unlockedStage ?? 1,
      exploreData: parsed.exploreData ?? null,
      calibration: parsed.calibration ?? null,
      plan: parsed.plan ?? null,
      completedTaskIds: parsed.completedTaskIds ?? [],
      lastAdjustment: parsed.lastAdjustment ?? null,
      showPlanSections: parsed.showPlanSections ?? false,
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

function syncActiveSavedPersona(ws: PersistedWorkspace): PersistedWorkspace {
  if (!ws.activePersonaId) return ws;
  const idx = ws.savedPersonas.findIndex((p) => p.id === ws.activePersonaId);
  if (idx === -1) return ws;
  const current = ws.savedPersonas[idx];
  const done = ws.completedTaskIds.length;
  const total = ws.plan ? ws.plan.weeks.flatMap((w) => w.tasks).length : 0;
  const updated: SavedUserPersona = {
    ...current,
    summary: `${ws.profile.education || "Student"} (${ws.profile.year})${
      total > 0 ? ` · ${done}/${total} tasks` : ""
    }`,
    updatedAt: new Date().toISOString(),
    profile: ws.profile,
    exploreData: ws.exploreData,
    calibration: ws.calibration,
    plan: ws.plan,
    completedTaskIds: ws.completedTaskIds,
    lastAdjustment: ws.lastAdjustment,
  };
  const nextList = [...ws.savedPersonas];
  nextList[idx] = updated;
  return { ...ws, savedPersonas: nextList };
}

function writeWorkspace(next: PersistedWorkspace) {
  if (typeof window === "undefined") return;
  try {
    const synced = syncActiveSavedPersona(next);
    const raw = JSON.stringify(synced);
    cachedRaw = raw;
    cachedParsed = synced;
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
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [companionOpen, setCompanionOpen] = useState(false);
  const [companionTab, setCompanionTab] = useState<CompanionTab>("ai");
  const [authUser, setAuthUser] = useState<AuthUserProfile | null>(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const [cloudSyncedAt, setCloudSyncedAt] = useState<string | null>(null);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [pendingSwitchTarget, setPendingSwitchTarget] = useState<
    | { type: "demo"; persona: DemoPersona }
    | { type: "saved"; saved: SavedUserPersona }
    | null
  >(null);

  const { theme } = useAppTheme();

  const stageSectionRef = useRef<HTMLDivElement>(null);
  const gapSectionRef = useRef<HTMLDivElement>(null);
  const roadmapSectionRef = useRef<HTMLDivElement>(null);

  // Sync auth session & load/hydrate cloud workspace when signed in
  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) return;

    let active = true;

    async function hydrateUserSession(rawUser: {
      id: string;
      email?: string | null;
      user_metadata?: Record<string, unknown>;
    }) {
      const metaName =
        typeof rawUser.user_metadata?.display_name === "string"
          ? rawUser.user_metadata.display_name
          : "";
      const nextUser: AuthUserProfile = {
        id: rawUser.id,
        email: rawUser.email ?? "",
        displayName: metaName || rawUser.email?.split("@")[0] || "Student",
      };
      if (!active) return;
      setAuthUser(nextUser);

      const row = await fetchCloudWorkspace(rawUser.id);
      if (!active) return;
      if (row && row.workspace && typeof row.workspace === "object") {
        const remote = row.workspace as Partial<PersistedWorkspace>;
        if (remote.profile) {
          const current = getWorkspaceSnapshot();
          writeWorkspace({
            ...current,
            ...remote,
            view: current.view,
          });
        }
        if (isValidThemeId(row.active_theme)) {
          applyTheme(row.active_theme);
        }
        setCloudSyncedAt(row.updated_at);
      }
    }

    void client.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        void hydrateUserSession(data.session.user);
      }
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        void hydrateUserSession(session.user);
      } else {
        setAuthUser(null);
        setCloudSyncedAt(null);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Debounced background sync to Supabase Postgres whenever signed-in workspace changes
  useEffect(() => {
    if (!authUser) return;
    const timer = setTimeout(() => {
      setCloudSyncing(true);
      void saveCloudWorkspace({
        userId: authUser.id,
        displayName: authUser.displayName,
        workspace: workspace as unknown as Record<string, unknown>,
        activeTheme: theme,
      }).then((ok) => {
        setCloudSyncing(false);
        if (ok) {
          setCloudSyncedAt(new Date().toISOString());
        }
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [authUser, workspace, theme]);

  const {
    view,
    profile,
    isProfileCollapsed,
    activePersonaId,
    savedPersonas,
    activeStage,
    unlockedStage,
    exploreData,
    calibration,
    plan,
    completedTaskIds,
    lastAdjustment,
    showPlanSections,
  } = workspace;

  // True if the user has a meaningful saved plan or profile
  const hasSavedData = Boolean(
    plan || (profile.education.trim() && isProfileCollapsed)
  );

  // The role label for the resume banner
  const savedRoleTitle = getProfileRoleLabel(profile);

  function updateWorkspace(patch: Partial<PersistedWorkspace>) {
    writeWorkspace({ ...workspace, ...patch });
  }

  function scrollToRef(ref: React.RefObject<HTMLDivElement | null>) {
    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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

  async function runPlanGeneration(
    targetProfile: StudentProfile,
    targetCalibration: QuizCalibrationSummary | null
  ) {
    setPlanLoading(true);
    setPlanError(null);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: targetProfile,
          calibration: targetCalibration,
        }),
      });
      if (!res.ok) {
        throw new Error(`Plan request failed (${res.status})`);
      }
      const data = (await res.json()) as CareerPlanResponse;
      const latest = getWorkspaceSnapshot();
      writeWorkspace({
        ...latest,
        plan: data,
        unlockedStage: 3,
        activeStage: 2,
        showPlanSections: true,
        lastAdjustment: null,
      });
    } catch (err) {
      setPlanError(
        err instanceof Error ? err.message : "Failed to generate skill gap & roadmap"
      );
    } finally {
      setPlanLoading(false);
    }
  }

  // ── View transitions ──

  function handleGoHome() {
    updateWorkspace({ view: "landing" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleGoAbout() {
    updateWorkspace({ view: "landing" });
    setTimeout(() => {
      document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }

  function handleStartPlan() {
    updateWorkspace({ view: "workspace" });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function handleResumePlan() {
    updateWorkspace({ view: "workspace" });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function handleStartFresh() {
    setExploreLoading(false);
    setExploreError(null);
    setPlanLoading(false);
    setPlanError(null);
    cachedRaw = null;
    cachedParsed = DEFAULT_WORKSPACE;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(WORKSPACE_EVENT));
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function handleCompanionAction(
    actionType: CompanionActionType,
    payload?: string
  ) {
    if (actionType === "load-persona" && payload) {
      const found = DEMO_PERSONAS.find((p) => p.id === payload);
      if (found) {
        handleLoadPersona(found);
        return;
      }
    }

    if (actionType === "start-not-sure") {
      const nextProfile: StudentProfile = {
        ...profile,
        targetRoleMode: "not-sure",
        targetRoleId: undefined,
      };
      if (nextProfile.education.trim()) {
        writeWorkspace({
          ...workspace,
          view: "workspace",
          profile: nextProfile,
          isProfileCollapsed: true,
          activeStage: 1,
          unlockedStage: 1,
          calibration: null,
          plan: null,
          lastAdjustment: null,
          showPlanSections: false,
        });
        void runCareerExplore(nextProfile);
        scrollToRef(stageSectionRef);
      } else {
        writeWorkspace({
          ...workspace,
          view: "workspace",
          profile: nextProfile,
          isProfileCollapsed: false,
          activeStage: 1,
        });
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    if (actionType === "select-curated-role" && payload) {
      const roleId = payload as CuratedRoleId;
      const nextProfile: StudentProfile = {
        ...profile,
        targetRoleMode: "curated",
        targetRoleId: roleId,
        customRole: "",
      };
      writeWorkspace({
        ...workspace,
        view: "workspace",
        profile: nextProfile,
        isProfileCollapsed: Boolean(nextProfile.education.trim()),
        activeStage: 1,
        unlockedStage: 1,
        calibration: null,
        plan: null,
        lastAdjustment: null,
        showPlanSections: false,
      });
      if (nextProfile.education.trim()) {
        scrollToRef(stageSectionRef);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }

    writeWorkspace({
      ...workspace,
      view: "workspace",
      isProfileCollapsed: false,
      activeStage: 1,
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ── Profile & Workspace handlers ──

  function syncWorkspaceImmediately(nextWorkspace: PersistedWorkspace) {
    if (!authUser) return;
    setCloudSyncing(true);
    void saveCloudWorkspace({
      userId: authUser.id,
      displayName: authUser.displayName,
      workspace: nextWorkspace as unknown as Record<string, unknown>,
      activeTheme: theme,
    }).then((ok) => {
      setCloudSyncing(false);
      if (ok) {
        setCloudSyncedAt(new Date().toISOString());
      }
    });
  }

  function buildSavedPersonaFromState(
    source: PersistedWorkspace,
    origin: "not-sure-ai" | "manual",
    labelOverride?: string,
    summaryOverride?: string
  ): SavedUserPersona {
    const roleLabel = getProfileRoleLabel(source.profile);
    const done = source.completedTaskIds.length;
    const total = source.plan
      ? source.plan.weeks.flatMap((w) => w.tasks).length
      : 0;
    const id =
      source.activePersonaId &&
      source.savedPersonas.some((p) => p.id === source.activePersonaId)
        ? source.activePersonaId
        : `user-persona-${Date.now()}`;

    return {
      id,
      label:
        labelOverride ||
        `${roleLabel} · ${source.profile.hoursPerWeek}h/wk`,
      summary:
        summaryOverride ||
        `${source.profile.education || "Student"} (${source.profile.year})${
          total > 0 ? ` · ${done}/${total} tasks` : ""
        }`,
      origin,
      updatedAt: new Date().toISOString(),
      profile: source.profile,
      exploreData: source.exploreData,
      calibration: source.calibration,
      plan: source.plan,
      completedTaskIds: source.completedTaskIds,
      lastAdjustment: source.lastAdjustment,
    };
  }

  function upsertSavedPersona(
    list: SavedUserPersona[],
    entry: SavedUserPersona
  ): SavedUserPersona[] {
    const filtered = list.filter((p) => p.id !== entry.id);
    return [entry, ...filtered].slice(0, 12);
  }

  function hasActiveUnsavedWork(): boolean {
    return Boolean(
      plan ||
        isProfileCollapsed ||
        completedTaskIds.length > 0 ||
        profile.education.trim()
    );
  }

  function handleProfileChange(next: StudentProfile) {
    updateWorkspace({ profile: next, activePersonaId: null });
  }

  function applyDemoPersonaNow(
    persona: DemoPersona,
    nextSavedList?: SavedUserPersona[]
  ) {
    setExploreError(null);
    setExploreLoading(false);
    setPlanError(null);
    setPlanLoading(false);
    setShowDashboard(false);
    const nextWs: PersistedWorkspace = {
      view: "workspace",
      profile: persona.profile,
      activePersonaId: persona.id,
      savedPersonas: nextSavedList ?? savedPersonas,
      isProfileCollapsed: false,
      activeStage: 1,
      unlockedStage: 1,
      exploreData: null,
      calibration: null,
      plan: null,
      completedTaskIds: persona.presetCompletedTaskIds ?? [],
      lastAdjustment: null,
      showPlanSections: false,
    };
    writeWorkspace(nextWs);
    syncWorkspaceImmediately(nextWs);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function applySavedPersonaNow(
    saved: SavedUserPersona,
    nextSavedList?: SavedUserPersona[]
  ) {
    setExploreError(null);
    setExploreLoading(false);
    setPlanError(null);
    setPlanLoading(false);
    setShowDashboard(false);
    const hasPlan = Boolean(saved.plan);
    const nextWs: PersistedWorkspace = {
      view: "workspace",
      profile: saved.profile,
      activePersonaId: saved.id,
      savedPersonas: nextSavedList ?? savedPersonas,
      isProfileCollapsed: hasPlan || Boolean(saved.exploreData),
      activeStage: hasPlan ? 3 : 1,
      unlockedStage: hasPlan ? 3 : 1,
      exploreData: saved.exploreData,
      calibration: saved.calibration,
      plan: saved.plan,
      completedTaskIds: saved.completedTaskIds,
      lastAdjustment: saved.lastAdjustment,
      showPlanSections: hasPlan,
    };
    writeWorkspace(nextWs);
    syncWorkspaceImmediately(nextWs);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function handleLoadPersona(persona: DemoPersona) {
    if (hasActiveUnsavedWork() && activePersonaId !== persona.id) {
      setPendingSwitchTarget({ type: "demo", persona });
      return;
    }
    applyDemoPersonaNow(persona);
  }

  function handleLoadSavedPersona(saved: SavedUserPersona) {
    if (hasActiveUnsavedWork() && activePersonaId !== saved.id) {
      setPendingSwitchTarget({ type: "saved", saved });
      return;
    }
    applySavedPersonaNow(saved);
  }

  function handleSaveCurrentPersona() {
    if (!profile.education.trim()) return;
    const entry = buildSavedPersonaFromState(workspace, "manual");
    const nextList = upsertSavedPersona(savedPersonas, entry);
    const nextWs: PersistedWorkspace = {
      ...workspace,
      activePersonaId: entry.id,
      savedPersonas: nextList,
    };
    writeWorkspace(nextWs);
    syncWorkspaceImmediately(nextWs);
  }

  function handleDeleteSavedPersona(id: string) {
    const nextList = savedPersonas.filter((p) => p.id !== id);
    const nextWs: PersistedWorkspace = {
      ...workspace,
      savedPersonas: nextList,
      activePersonaId: activePersonaId === id ? null : activePersonaId,
    };
    writeWorkspace(nextWs);
    syncWorkspaceImmediately(nextWs);
  }

  function handleConfirmSaveAndSwitch() {
    if (!pendingSwitchTarget) return;
    const entry = buildSavedPersonaFromState(workspace, "manual");
    const nextList = upsertSavedPersona(savedPersonas, entry);
    const target = pendingSwitchTarget;
    setPendingSwitchTarget(null);
    if (target.type === "demo") {
      applyDemoPersonaNow(target.persona, nextList);
    } else {
      applySavedPersonaNow(target.saved, nextList);
    }
  }

  function handleConfirmDiscardAndSwitch() {
    if (!pendingSwitchTarget) return;
    const target = pendingSwitchTarget;
    setPendingSwitchTarget(null);
    if (target.type === "demo") {
      applyDemoPersonaNow(target.persona);
    } else {
      applySavedPersonaNow(target.saved);
    }
  }

  function handleSubmitOnboarding(submitted: StudentProfile) {
    const isCustom = submitted.targetRoleMode === "custom";
    const isNotSure = submitted.targetRoleMode === "not-sure";

    writeWorkspace({
      ...workspace,
      profile: submitted,
      isProfileCollapsed: true,
      activeStage: isCustom ? 2 : 1,
      unlockedStage: isCustom ? 2 : 1,
      exploreData: isNotSure ? workspace.exploreData : null,
      calibration: null,
      plan: null,
      lastAdjustment: null,
      showPlanSections: isCustom,
    });

    if (isNotSure) {
      void runCareerExplore(submitted);
      scrollToRef(stageSectionRef);
    } else if (isCustom) {
      void runPlanGeneration(submitted, null);
      scrollToRef(gapSectionRef);
    } else {
      scrollToRef(stageSectionRef);
    }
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

    // Automatically add AI-discovered persona into user's Saved Personas tab + sync to cloud
    const latest = getWorkspaceSnapshot();
    const aiSavedEntry: SavedUserPersona = {
      id: `ai-persona-${rec.roleId}-${Date.now()}`,
      label: `AI Pick · ${rec.title}`,
      summary: `${rec.fitScore}% fit · ${nextProfile.hoursPerWeek}h/wk · ${
        nextProfile.education || "Student"
      }`,
      origin: "not-sure-ai",
      updatedAt: new Date().toISOString(),
      profile: nextProfile,
      exploreData: latest.exploreData,
      calibration: null,
      plan: null,
      completedTaskIds: [],
      lastAdjustment: null,
    };
    const nextSavedList = upsertSavedPersona(latest.savedPersonas, aiSavedEntry);

    const nextWs: PersistedWorkspace = {
      ...latest,
      profile: nextProfile,
      activePersonaId: aiSavedEntry.id,
      savedPersonas: nextSavedList,
      isProfileCollapsed: true,
      activeStage: isCustom ? 2 : 1,
      unlockedStage: isCustom ? 2 : 1,
      calibration: null,
      plan: null,
      lastAdjustment: null,
      showPlanSections: isCustom,
    };
    writeWorkspace(nextWs);
    syncWorkspaceImmediately(nextWs);

    if (isCustom) {
      void runPlanGeneration(nextProfile, null);
      scrollToRef(gapSectionRef);
    } else {
      scrollToRef(stageSectionRef);
    }
  }

  function handleCompleteCalibration(summary: QuizCalibrationSummary) {
    writeWorkspace({
      ...getWorkspaceSnapshot(),
      calibration: summary,
    });
  }

  function handleProceedToAnalysis(summary: QuizCalibrationSummary) {
    writeWorkspace({
      ...getWorkspaceSnapshot(),
      calibration: summary,
      activeStage: 2,
      unlockedStage: 2,
      showPlanSections: true,
    });
    void runPlanGeneration(profile, summary);
    scrollToRef(gapSectionRef);
  }

  function handleToggleTask(taskId: string) {
    const exists = completedTaskIds.includes(taskId);
    const nextIds = exists
      ? completedTaskIds.filter((id) => id !== taskId)
      : [...completedTaskIds, taskId];
    updateWorkspace({ completedTaskIds: nextIds });
  }

  function handleApplyAdjustment(adj: AdjustPlanResponse) {
    if (!plan) return;
    const nextProfile: StudentProfile = {
      ...profile,
      hoursPerWeek: adj.updatedHoursPerWeek,
    };
    const nextPlan: CareerPlanResponse = {
      ...plan,
      weeks: adj.updatedWeeks,
    };
    updateWorkspace({
      profile: nextProfile,
      plan: nextPlan,
      lastAdjustment: adj,
      activeStage: 3,
    });
  }

  async function handleSignOut() {
    const client = getSupabaseBrowserClient();
    if (client) {
      await client.auth.signOut();
    }
    setAuthUser(null);
    setCloudSyncedAt(null);
  }

  function handleAuthSuccess(user: AuthUserProfile) {
    setAuthUser(user);
    setShowDashboard(true);
    updateWorkspace({ view: "workspace" });
  }

  function handleExpandProfile() {
    setShowDashboard(false);
    updateWorkspace({ isProfileCollapsed: false, activeStage: 1 });
  }

  function handleSelectStage(stage: JourneyStage) {
    setShowDashboard(false);
    if (stage === 1) {
      updateWorkspace({ activeStage: 1, isProfileCollapsed: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (stage === 2) {
      updateWorkspace({ activeStage: 2, isProfileCollapsed: true });
      scrollToRef(gapSectionRef);
    } else {
      updateWorkspace({ activeStage: 3, isProfileCollapsed: true });
      scrollToRef(roadmapSectionRef);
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
            plan,
            completedTaskIds,
            lastAdjustment,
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
    setPlanLoading(false);
    setPlanError(null);
    cachedRaw = null;
    cachedParsed = DEFAULT_WORKSPACE;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(WORKSPACE_EVENT));
    } catch {
      // ignore
    }
  }

  // Compute live readiness boosted by ticked roadmap tasks
  const totalTasks = plan ? plan.weeks.flatMap((w) => w.tasks).length : 0;
  const completedCount = plan
    ? plan.weeks
        .flatMap((w) => w.tasks)
        .filter((t) => completedTaskIds.includes(t.id)).length
    : 0;
  const liveReadinessPct = plan
    ? Math.min(
        100,
        plan.readinessPct +
          (totalTasks > 0
            ? Math.round(
                (completedCount / totalTasks) * (100 - plan.readinessPct) * 0.85
              )
            : 0)
      )
    : 0;

  const companionWidget = (
    <FloatingAICompanion
      view={view}
      profile={profile}
      open={companionOpen}
      onOpenChange={setCompanionOpen}
      activeTab={companionTab}
      onTabChange={setCompanionTab}
      userDisplayName={authUser?.displayName ?? ""}
      userEmail={authUser?.email ?? ""}
      onExecuteAction={handleCompanionAction}
    />
  );

  const authModal = (
    <AuthModal
      open={authModalOpen}
      onClose={() => setAuthModalOpen(false)}
      onAuthSuccess={handleAuthSuccess}
    />
  );

  const personaSwitchModal = (
    <PersonaSwitchModal
      open={Boolean(pendingSwitchTarget)}
      currentRoleLabel={savedRoleTitle}
      currentTaskSummary={
        totalTasks > 0
          ? `${completedCount}/${totalTasks} tasks`
          : profile.education || "Draft profile"
      }
      targetLabel={
        pendingSwitchTarget?.type === "demo"
          ? pendingSwitchTarget.persona.label
          : pendingSwitchTarget?.saved.label ?? ""
      }
      isSignedIn={Boolean(authUser)}
      onSaveAndSwitch={handleConfirmSaveAndSwitch}
      onDiscardAndSwitch={handleConfirmDiscardAndSwitch}
      onCancel={() => setPendingSwitchTarget(null)}
    />
  );

  // ── LANDING VIEW ──
  if (view === "landing") {
    return (
      <div className="min-h-screen flex flex-col bg-canvas">
        {/* Resume banner — shown only when there's saved data */}
        {hasSavedData && (
          <ResumeBanner
            roleTitle={savedRoleTitle}
            onResume={handleResumePlan}
            onStartFresh={handleStartFresh}
          />
        )}

        {/* Rich Landing Navbar: Section links + About near Start + Theme Dropdown */}
        <header className="sticky top-0 z-40 bg-header backdrop-blur-md border-b border-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="order-1 flex items-center gap-2.5 shrink-0 group"
            >
              <div className="w-9 h-9 rounded-xl bg-canvas border border-subtle group-hover:border-brand transition-colors p-1.5 flex items-center justify-center">
                <BrandLogoMark size={22} />
              </div>
              <div>
                <div className="text-sm sm:text-base font-extrabold tracking-tight text-ink leading-tight">
                  Let&apos;s See
                </div>
                <div className="hidden sm:block text-[11px] font-semibold text-brand leading-tight">
                  What will you do next?
                </div>
              </div>
            </a>

            {/* Section Navigation Links */}
            <nav
              aria-label="Landing page sections"
              className="order-3 lg:order-2 w-full lg:w-auto flex items-center justify-start lg:justify-center gap-1 sm:gap-1.5 overflow-x-auto border-t border-soft lg:border-t-0 pt-2 lg:pt-0"
            >
              {[
                { label: "How It Works", href: "#how-it-works" },
                { label: "Features", href: "#features" },
                { label: "Tracks & Quiz", href: "#tracks" },
                { label: "FAQ", href: "#faq" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-xs sm:text-sm font-bold text-ink-2 hover:text-ink px-2.5 py-1.5 rounded-lg hover:bg-muted transition-colors whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setCompanionTab("support");
                  setCompanionOpen(true);
                }}
                className="text-xs sm:text-sm font-bold text-ink-2 hover:text-ink px-2.5 py-1.5 rounded-lg hover:bg-muted transition-colors whitespace-nowrap cursor-pointer"
              >
                Support
              </button>
            </nav>

            {/* Right Cluster: Theme Dropdown + About + Account + Start button */}
            <div className="order-2 lg:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
              <ThemeSwitcher compact />
              <a
                href="#about"
                className="text-xs sm:text-sm font-bold text-ink-2 hover:text-ink border border-subtle hover:border-brand bg-surface px-2.5 sm:px-3 py-1.5 rounded-xl transition-colors"
              >
                About
              </a>
              {authUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowDashboard(true);
                    updateWorkspace({ view: "workspace" });
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-progress-border bg-progress-soft text-progress-ink text-xs font-extrabold cursor-pointer"
                >
                  <span className="w-4 h-4 rounded-full bg-progress text-on-progress text-[10px] font-bold inline-flex items-center justify-center">
                    {authUser.displayName.charAt(0).toUpperCase()}
                  </span>
                  <span>Dashboard</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-subtle hover:border-brand bg-surface text-xs font-bold text-ink transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-brand" />
                  <span>Sign In</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleStartPlan}
                className="inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-xs sm:text-sm font-extrabold transition-all shadow-xs hover:shadow-sm cursor-pointer shrink-0"
              >
                <span className="sm:hidden">Start →</span>
                <span className="hidden sm:inline">Start My Plan →</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <LandingHero onStartPlan={handleStartPlan} onLoadPersona={handleLoadPersona} />
          <HowItWorks />
          <BentoCapabilities />
          <CuratedTracksPreview
            onStartRole={(roleId) =>
              handleCompanionAction("select-curated-role", roleId)
            }
            onStartNotSure={() => handleCompanionAction("start-not-sure")}
          />
          <AboutAuthor />
          <HomeFaq />
        </main>

        <LandingFooter />
        <ScrollToTopButton />
        {companionWidget}
        {authModal}
        {personaSwitchModal}
      </div>
    );
  }

  // ── WORKSPACE VIEW ──
  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <Navbar
        activeStage={activeStage}
        unlockedStage={unlockedStage}
        onSelectStage={handleSelectStage}
        showDashboard={showDashboard}
        onSelectDashboard={() => setShowDashboard(true)}
        onGoHome={handleGoHome}
        onGoAbout={handleGoAbout}
        onOpenSupport={() => {
          setCompanionTab("support");
          setCompanionOpen(true);
        }}
        user={authUser}
        onOpenAuth={() => setAuthModalOpen(true)}
        activePersonaId={activePersonaId}
        savedPersonas={savedPersonas}
        onSaveCurrentPersona={handleSaveCurrentPersona}
        onLoadSavedPersona={handleLoadSavedPersona}
        onDeleteSavedPersona={handleDeleteSavedPersona}
        onLoadPersona={(persona) => {
          handleLoadPersona(persona);
        }}
        onExportJson={handleExportJson}
        onReset={handleReset}
        canExport={Boolean(profile.education.trim())}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {showDashboard ? (
          <UserDashboard
            user={authUser}
            cloudSyncedAt={cloudSyncedAt}
            cloudSyncing={cloudSyncing}
            profile={profile}
            plan={plan}
            calibration={calibration}
            completedTaskIds={completedTaskIds}
            liveReadinessPct={liveReadinessPct}
            onOpenAuth={() => setAuthModalOpen(true)}
            onSignOut={() => void handleSignOut()}
            onGoToStage={handleSelectStage}
            onEditProfile={handleExpandProfile}
            onLoadPersona={(persona) => {
              setShowDashboard(false);
              handleLoadPersona(persona);
            }}
            onExportJson={handleExportJson}
          />
        ) : !isProfileCollapsed ? (
          <div className="animate-fade-up">
            <OnboardingForm
              profile={profile}
              activePersonaId={activePersonaId}
              onChange={handleProfileChange}
              onLoadPersona={handleLoadPersona}
              onBackToHome={handleGoHome}
              onSubmit={handleSubmitOnboarding}
            />
          </div>
        ) : (
          <div className="animate-fade-up space-y-8">
            <ProfilePill profile={profile} onEdit={handleExpandProfile} />

            <div ref={stageSectionRef} className="space-y-8">
              {/* Step 2: Career Explorer when "Not sure" */}
              {profile.targetRoleMode === "not-sure" && (
                <div className="animate-fade-up">
                  <CareerExplorer
                    loading={exploreLoading}
                    data={exploreData}
                    error={exploreError}
                    hoursPerWeek={profile.hoursPerWeek}
                    onRetry={() => void runCareerExplore(profile)}
                    onSelectRole={handleSelectExploredRole}
                  />
                </div>
              )}

              {/* Step 3: Micro-Diagnostic Quiz for curated role */}
              {profile.targetRoleMode === "curated" &&
                profile.targetRoleId &&
                !showPlanSections && (
                  <div className="animate-fade-up">
                    <MicroQuiz
                      key={profile.targetRoleId}
                      roleId={profile.targetRoleId}
                      selfSkills={profile.skills}
                      existingCalibration={calibration}
                      onCompleteCalibration={handleCompleteCalibration}
                      onProceedToAnalysis={handleProceedToAnalysis}
                    />
                  </div>
                )}

              {/* Stage 2 (Skill Gap & Readiness) + Stage 3 (Roadmap, Projects, Progress, Adjust) */}
              {showPlanSections && (
                <>
                  <div ref={gapSectionRef} className="scroll-mt-24 animate-fade-up">
                    <SkillGapView
                      loading={planLoading}
                      plan={plan}
                      error={planError}
                      liveReadinessPct={liveReadinessPct}
                      onRetry={() => void runPlanGeneration(profile, calibration)}
                      onJumpToRoadmap={() => {
                        updateWorkspace({ activeStage: 3 });
                        scrollToRef(roadmapSectionRef);
                      }}
                    />
                  </div>

                  {plan && !planLoading && (
                    <div ref={roadmapSectionRef} className="scroll-mt-24 animate-fade-up">
                      <RoadmapWorkspace
                        profile={profile}
                        plan={plan}
                        completedTaskIds={completedTaskIds}
                        liveReadinessPct={liveReadinessPct}
                        lastAdjustment={lastAdjustment}
                        onToggleTask={handleToggleTask}
                        onApplyAdjustment={handleApplyAdjustment}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </main>
      {companionWidget}
      {authModal}
      {personaSwitchModal}
    </div>
  );
}
