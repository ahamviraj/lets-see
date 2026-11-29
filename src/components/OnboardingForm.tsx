"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import type {
  CuratedRoleId,
  DemoPersona,
  RatedSkill,
  SkillLevel,
  StudentProfile,
} from "@/types/career";
import {
  COMMON_INTERESTS,
  CURATED_ROLES,
  DEMO_PERSONAS,
  GENERAL_SUGGESTED_SKILLS,
  YEAR_OPTIONS,
} from "@/data/roles";

interface OnboardingFormProps {
  profile: StudentProfile;
  activePersonaId: string | null;
  onChange: (next: StudentProfile) => void;
  onLoadPersona: (persona: DemoPersona) => void;
  onBackToHome?: () => void;
  onSubmit: (submitted: StudentProfile) => void;
}

const SKILL_LEVELS: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];

const EDUCATION_SUGGESTIONS: string[] = [
  "B.Tech CSE",
  "B.Tech IT / Software Engineering",
  "B.Tech ECE / EEE",
  "BCA (Bachelor of Computer Applications)",
  "MCA (Master of Computer Applications)",
  "B.Sc Computer Science",
  "B.Sc Data Science / Mathematics",
  "NIOS Senior Secondary PCM",
  "Class 12 PCM (CBSE / ISC)",
  "Class 12 Commerce / Humanities",
  "B.Com / BBA",
  "MBA / PGDM",
  "Diploma in Computer Engineering",
  "Self-Taught / Career Switcher",
];

const INTEREST_SUGGESTIONS: string[] = [
  "Robotics",
  "FinTech",
  "Generative AI",
  "Cybersecurity",
  "Game Development",
  "DevOps & SRE",
  "Mobile Apps (iOS / Android)",
  "Blockchain / Web3",
  "Embedded Systems / IoT",
  "Quant & Algorithmic Finance",
  "Product Management",
  "Bioinformatics / HealthTech",
  "EdTech",
  "Computer Vision",
  "Natural Language Processing",
];

export function OnboardingForm({
  profile,
  activePersonaId,
  onChange,
  onLoadPersona,
  onBackToHome,
  onSubmit,
}: OnboardingFormProps) {
  const [customInterest, setCustomInterest] = useState("");
  const [customSkill, setCustomSkill] = useState("");
  const [educationSuggestOpen, setEducationSuggestOpen] = useState(false);
  const [interestSuggestOpen, setInterestSuggestOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestedSkills: readonly string[] =
    profile.targetRoleMode === "curated" && profile.targetRoleId
      ? CURATED_ROLES[profile.targetRoleId].suggestedSkills
      : GENERAL_SUGGESTED_SKILLS;

  function toggleInterest(interest: string) {
    const exists = profile.interests.includes(interest);
    const nextInterests = exists
      ? profile.interests.filter((item) => item !== interest)
      : [...profile.interests, interest];
    onChange({ ...profile, interests: nextInterests });
    setError(null);
  }

  function addCustomInterest() {
    const cleaned = customInterest.trim();
    if (!cleaned) return;
    if (!profile.interests.some((i) => i.toLowerCase() === cleaned.toLowerCase())) {
      onChange({ ...profile, interests: [...profile.interests, cleaned] });
    }
    setCustomInterest("");
    setError(null);
  }

  function toggleSuggestedSkill(skillName: string) {
    const exists = profile.skills.some(
      (s) => s.name.toLowerCase() === skillName.toLowerCase()
    );
    const nextSkills = exists
      ? profile.skills.filter(
          (s) => s.name.toLowerCase() !== skillName.toLowerCase()
        )
      : [...profile.skills, { name: skillName, level: "Beginner" as SkillLevel }];
    onChange({ ...profile, skills: nextSkills });
    setError(null);
  }

  function addCustomSkill() {
    const cleaned = customSkill.trim();
    if (!cleaned) return;
    if (
      !profile.skills.some((s) => s.name.toLowerCase() === cleaned.toLowerCase())
    ) {
      onChange({
        ...profile,
        skills: [...profile.skills, { name: cleaned, level: "Beginner" }],
      });
    }
    setCustomSkill("");
    setError(null);
  }

  function updateSkillLevel(skillName: string, level: SkillLevel) {
    const nextSkills: RatedSkill[] = profile.skills.map((s) =>
      s.name === skillName ? { ...s, level } : s
    );
    onChange({ ...profile, skills: nextSkills });
  }

  function removeSkill(skillName: string) {
    onChange({
      ...profile,
      skills: profile.skills.filter((s) => s.name !== skillName),
    });
  }

  function selectCuratedRole(roleId: CuratedRoleId) {
    onChange({
      ...profile,
      targetRoleMode: "curated",
      targetRoleId: roleId,
    });
    setError(null);
  }

  function selectNotSure() {
    onChange({
      ...profile,
      targetRoleMode: "not-sure",
      targetRoleId: undefined,
    });
    setError(null);
  }

  function selectCustomMode(roleText?: string) {
    onChange({
      ...profile,
      targetRoleMode: "custom",
      targetRoleId: undefined,
      customRole: roleText ?? profile.customRole ?? "",
    });
    setError(null);
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profile.education.trim()) {
      setError(
        "Please enter your education or background (e.g., B.Tech Computer Science or Senior Secondary PCM)."
      );
      return;
    }
    if (profile.interests.length === 0) {
      setError("Pick at least one interest so recommendations stay personalised.");
      return;
    }
    if (profile.targetRoleMode === "custom" && !profile.customRole?.trim()) {
      setError(
        "Enter a custom target role, or choose one of the curated roles / Not sure."
      );
      return;
    }
    if (profile.targetRoleMode === "curated" && !profile.targetRoleId) {
      setError("Select a target role or choose 'Not sure — Help me pick'.");
      return;
    }
    setError(null);
    onSubmit(profile);
  }

  const totalHours = profile.hoursPerWeek * profile.timelineWeeks;

  const ctaLabel =
    profile.targetRoleMode === "not-sure"
      ? "Discover My Career Paths"
      : profile.targetRoleMode === "custom"
      ? "Generate Custom Role Plan"
      : "Start 5-Q Diagnostic Check";

  return (
    <form onSubmit={handleFormSubmit} className="space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-brand-soft text-brand-ink border border-brand-border">
              Step 01 · Honest Baseline
            </span>
            {onBackToHome && (
              <button
                type="button"
                onClick={onBackToHome}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-subtle bg-surface hover:border-brand text-xs font-bold text-ink-2 hover:text-ink transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home</span>
              </button>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Where do you stand today?
          </h1>
          <p className="text-sm sm:text-base text-ink-2 mt-1">
            Share your background, time budget, and current skills — or load a 1-click evaluator persona.
          </p>
        </div>
        <div className="font-mono text-xs font-bold px-3 py-1.5 rounded-lg bg-surface border border-subtle text-progress-ink self-start sm:self-auto whitespace-nowrap shrink-0">
          Total Budget: {totalHours} hrs
        </div>
      </div>

      {/* 1-Click Evaluator Personas Bar */}
      <div className="bg-gradient-to-r from-surface to-brand-soft/65 border border-subtle rounded-2xl p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-brand-ink flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand" />
              One-Click Evaluator Personas (Brief Examples 1–3)
            </div>
            <p className="text-xs sm:text-sm text-ink-2 mt-0.5">
              Test how recommendations adapt across different goals, skill levels, and weekly schedules:
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_PERSONAS.map((persona) => {
              const isSelected = activePersonaId === persona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => {
                    onLoadPersona(persona);
                    setError(null);
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? "border-brand bg-brand-soft text-brand-ink shadow-xs"
                      : "border-subtle bg-surface text-ink hover:border-brand"
                  }`}
                >
                  {persona.badge}. {persona.label.replace(/^\d+\.\s*/, "")}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 2-Column Onboarding Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Card: Profile & Time Budget */}
        <div className="bg-surface border border-subtle rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <h2 className="text-lg font-extrabold text-ink">
            1. Profile &amp; Time Budget
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 relative">
              <label
                htmlFor="education-input"
                className="block text-xs font-bold text-ink mb-1.5"
              >
                Education / Stream
              </label>
              <input
                id="education-input"
                type="text"
                autoComplete="off"
                value={profile.education}
                onFocus={() => setEducationSuggestOpen(true)}
                onBlur={() => setEducationSuggestOpen(false)}
                onChange={(e) => {
                  onChange({ ...profile, education: e.target.value });
                  setEducationSuggestOpen(true);
                  setError(null);
                }}
                placeholder="e.g., B.Tech CSE or NIOS Senior Secondary PCM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-subtle bg-canvas text-sm font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface transition-colors"
              />
              {educationSuggestOpen && (() => {
                const q = profile.education.trim().toLowerCase();
                const matches = EDUCATION_SUGGESTIONS.filter(
                  (item) =>
                    item.toLowerCase().includes(q) &&
                    item.toLowerCase() !== q
                ).slice(0, 7);
                if (matches.length === 0) return null;
                return (
                  <div
                    role="listbox"
                    aria-label="Education suggestions"
                    className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-subtle bg-surface shadow-lg py-1.5 max-h-52 overflow-y-auto"
                  >
                    <div className="px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                      Suggested Streams
                    </div>
                    {matches.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onChange({ ...profile, education: suggestion });
                          setEducationSuggestOpen(false);
                          setError(null);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs font-semibold text-ink hover:bg-brand-soft hover:text-brand-ink transition-colors cursor-pointer"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>

            <div>
              <label
                htmlFor="year-select"
                className="block text-xs font-bold text-ink mb-1.5"
              >
                Current Stage
              </label>
              <select
                id="year-select"
                value={profile.year}
                onChange={(e) => onChange({ ...profile, year: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-subtle bg-canvas text-sm font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface transition-colors"
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interests */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-ink">
                Interests ({profile.interests.length} selected)
              </label>
              <span className="text-[11px] text-ink-muted">Click to toggle</span>
            </div>
            <div className="flex flex-wrap gap-2 mb-2.5">
              {COMMON_INTERESTS.map((interest) => {
                const selected = profile.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleInterest(interest)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      selected
                        ? "border-progress-border bg-progress-soft text-progress-ink"
                        : "border-subtle bg-canvas text-ink-2 hover:border-ink"
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                    <span>{interest}</span>
                  </button>
                );
              })}

              {profile.interests
                .filter(
                  (item) =>
                    !COMMON_INTERESTS.includes(
                      item as (typeof COMMON_INTERESTS)[number]
                    )
                )
                .map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={true}
                    onClick={() => toggleInterest(item)}
                    className="px-3 py-1.5 rounded-lg border border-progress-border bg-progress-soft text-progress-ink text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    <span>{item}</span>
                  </button>
                ))}
            </div>

            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  autoComplete="off"
                  value={customInterest}
                  onFocus={() => setInterestSuggestOpen(true)}
                  onBlur={() => setInterestSuggestOpen(false)}
                  onChange={(e) => {
                    setCustomInterest(e.target.value);
                    setInterestSuggestOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomInterest();
                      setInterestSuggestOpen(false);
                    }
                  }}
                  placeholder="Add another interest (e.g., Robotics, FinTech)"
                  className="w-full px-3 py-2 rounded-xl border border-subtle bg-canvas text-xs font-medium text-ink focus:outline-none focus:border-progress focus:bg-surface"
                />
                {interestSuggestOpen && (() => {
                  const q = customInterest.trim().toLowerCase();
                  const matches = INTEREST_SUGGESTIONS.filter(
                    (item) =>
                      !profile.interests.some(
                        (sel) => sel.toLowerCase() === item.toLowerCase()
                      ) && item.toLowerCase().includes(q)
                  ).slice(0, 8);
                  if (matches.length === 0) return null;
                  return (
                    <div
                      role="listbox"
                      aria-label="Interest suggestions"
                      className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-subtle bg-surface shadow-lg py-1.5 max-h-48 overflow-y-auto"
                    >
                      <div className="px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                        Popular Interests
                      </div>
                      <div className="flex flex-wrap gap-1.5 px-3 py-1.5">
                        {matches.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              onChange({
                                ...profile,
                                interests: [...profile.interests, item],
                              });
                              setCustomInterest("");
                              setError(null);
                            }}
                            className="px-2.5 py-1 rounded-lg border border-subtle bg-canvas hover:border-progress-border hover:bg-progress-soft hover:text-progress-ink text-[11px] font-bold text-ink-2 transition-colors cursor-pointer"
                          >
                            + {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={addCustomInterest}
                className="px-3 py-2 rounded-xl border border-subtle bg-surface hover:border-ink text-xs font-bold text-ink inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Weekly Time & Horizon Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-canvas border border-subtle">
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <label htmlFor="hours-slider" className="text-ink">
                  Weekly Time
                </label>
                <span className="font-mono text-brand-ink">
                  {profile.hoursPerWeek} hrs/wk
                </span>
              </div>
              <input
                id="hours-slider"
                type="range"
                min={3}
                max={30}
                step={1}
                value={profile.hoursPerWeek}
                onChange={(e) =>
                  onChange({
                    ...profile,
                    hoursPerWeek: Number(e.target.value),
                  })
                }
                className="w-full accent-[var(--accent-primary)] cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-ink-muted mt-1">
                <span>3h</span>
                <span>15h</span>
                <span>30h</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-2">
                <label htmlFor="weeks-slider" className="text-ink">
                  Target Horizon
                </label>
                <span className="font-mono text-progress-ink">
                  {profile.timelineWeeks} weeks
                </span>
              </div>
              <input
                id="weeks-slider"
                type="range"
                min={4}
                max={24}
                step={1}
                value={profile.timelineWeeks}
                onChange={(e) =>
                  onChange({
                    ...profile,
                    timelineWeeks: Number(e.target.value),
                  })
                }
                className="w-full accent-[var(--accent-secondary)] cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-ink-muted mt-1">
                <span>4w</span>
                <span>12w</span>
                <span>24w</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: Target Role & Self-Rated Skills */}
        <div className="bg-surface border border-subtle rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-ink">
              2. Target Role &amp; Self-Rated Skills
            </h2>

            {/* Role Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(CURATED_ROLES) as CuratedRoleId[]).map((roleId) => {
                const role = CURATED_ROLES[roleId];
                const isSelected =
                  profile.targetRoleMode === "curated" &&
                  profile.targetRoleId === roleId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectCuratedRole(role.id)}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "border-2 border-brand bg-brand-soft shadow-xs"
                        : "border-subtle bg-surface hover:border-ink"
                    }`}
                  >
                    <div className="text-sm font-extrabold text-ink">
                      {role.title}
                    </div>
                    <div className="font-mono text-[10.5px] font-bold text-progress-ink mt-0.5">
                      CURATED BANK + 5-Q QUIZ
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                aria-pressed={profile.targetRoleMode === "not-sure"}
                onClick={selectNotSure}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  profile.targetRoleMode === "not-sure"
                    ? "border-2 border-progress bg-progress-soft shadow-xs"
                    : "border-dashed border-progress/60 bg-progress-soft/45 hover:border-progress"
                }`}
              >
                <div className="text-sm font-extrabold text-progress-ink flex items-center gap-1.5">
                  <Compass className="w-4 h-4" />
                  <span>Not sure — Help me pick</span>
                </div>
                <div className="font-mono text-[10.5px] font-bold text-progress-ink mt-0.5">
                  AI CAREER EXPLORER
                </div>
              </button>
            </div>

            {/* Custom Role Input */}
            <div className="p-3 rounded-xl bg-canvas border border-subtle">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="custom-role-input"
                  className="text-xs font-bold text-ink"
                >
                  Or type a custom role
                </label>
                {profile.targetRoleMode === "custom" && (
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-brand-soft text-brand-ink border border-brand-border">
                    AI-generated plan, not from our curated bank
                  </span>
                )}
              </div>
              <input
                id="custom-role-input"
                type="text"
                value={
                  profile.targetRoleMode === "custom"
                    ? profile.customRole ?? ""
                    : ""
                }
                onFocus={() => {
                  if (profile.targetRoleMode !== "custom") {
                    selectCustomMode("");
                  }
                }}
                onChange={(e) => selectCustomMode(e.target.value)}
                placeholder="e.g., Backend / Cloud Engineer, Android Kotlin Developer"
                className="w-full px-3 py-2 rounded-lg border border-subtle bg-surface text-xs sm:text-sm font-medium text-ink focus:outline-none focus:border-brand"
              />
            </div>

            {/* Quick-Toggle Suggested Skill Chips */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-ink">
                  Quick-add skills you already know
                </span>
                <span className="text-[11px] text-ink-muted">
                  Click to add / remove
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {suggestedSkills.map((skillName) => {
                  const active = profile.skills.some(
                    (s) => s.name.toLowerCase() === skillName.toLowerCase()
                  );
                  return (
                    <button
                      key={skillName}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSuggestedSkill(skillName)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 transition-all cursor-pointer ${
                        active
                          ? "border-brand bg-brand-soft text-brand-ink"
                          : "border-subtle bg-canvas text-ink-2 hover:border-ink"
                      }`}
                    >
                      {active ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Plus className="w-3 h-3 text-ink-muted" />
                      )}
                      <span>{skillName}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomSkill();
                    }
                  }}
                  placeholder="Add custom skill (e.g., Docker, Kotlin, C++)"
                  className="flex-1 px-3 py-2 rounded-xl border border-subtle bg-canvas text-xs font-medium text-ink focus:outline-none focus:border-brand focus:bg-surface"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  className="px-3 py-2 rounded-xl border border-subtle bg-surface hover:border-ink text-xs font-bold text-ink inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {/* Selected Skills with 3-Level Segmented Buttons */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {profile.skills.length === 0 ? (
                  <p className="text-xs text-ink-muted italic py-2">
                    No skills selected yet — total beginners are welcome! Click any chip above or submit directly.
                  </p>
                ) : (
                  profile.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-canvas border border-subtle"
                    >
                      <span className="text-xs sm:text-sm font-bold text-ink">
                        {skill.name}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <div
                          role="group"
                          aria-label={`${skill.name} proficiency level`}
                          className="inline-flex rounded-lg border border-subtle bg-surface p-0.5"
                        >
                          {SKILL_LEVELS.map((lvl) => {
                            const selected = skill.level === lvl;
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => updateSkillLevel(skill.name, lvl)}
                                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                                  selected
                                    ? lvl === "Advanced"
                                      ? "bg-progress text-on-progress"
                                      : lvl === "Intermediate"
                                      ? "bg-brand text-on-brand"
                                      : "bg-contrast text-on-contrast"
                                    : "text-ink-muted hover:text-ink"
                                }`}
                              >
                                {lvl}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeSkill(skill.name)}
                          aria-label={`Remove ${skill.name}`}
                          className="p-1 text-ink-muted hover:text-danger-ink cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Error + Submit Footer */}
          <div className="pt-3 border-t border-soft space-y-3">
            {error && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-danger-soft border border-danger-border text-xs font-semibold text-danger-ink">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-ink-2">
                {profile.targetRoleMode === "not-sure"
                  ? "Next: AI ranks 3 best-fit tech career paths for you"
                  : profile.targetRoleMode === "custom"
                  ? "Next: Custom AI skill gap + roadmap (quiz skipped)"
                  : "Next: 5-question micro-diagnostic calibrates your level"}
              </span>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-on-brand text-sm font-extrabold shadow-xs transition-colors cursor-pointer"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
