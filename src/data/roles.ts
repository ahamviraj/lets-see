import type { CuratedRoleId, CuratedRoleMeta, DemoPersona } from "@/types/career";

export const COMMON_INTERESTS = [
  "Artificial Intelligence",
  "Problem Solving",
  "Web Apps",
  "Data & Analytics",
  "Cloud & APIs",
  "Systems & Security",
  "UI / Product Design",
  "Open Source",
] as const;

export const YEAR_OPTIONS = [
  "Middle School (~Class 8)",
  "Secondary (Class 9–10)",
  "Senior Secondary (Class 11–12)",
  "1st Year",
  "2nd Year",
  "3rd Year",
  "Final Year",
  "Fresh Graduate",
  "Self-Taught / Career Switcher",
] as const;

export const CURATED_ROLES: Record<CuratedRoleId, CuratedRoleMeta> = {
  "ai-ml-engineer": {
    id: "ai-ml-engineer",
    title: "AI / ML Engineer",
    shortTitle: "AI/ML Engineer",
    tagline: "Build, evaluate, and ship intelligent models into real products.",
    suggestedSkills: [
      "Python",
      "Basic Mathematics",
      "Linear Algebra",
      "Probability & Statistics",
      "NumPy & Pandas",
      "Scikit-learn",
      "Git",
      "SQL",
    ],
  },
  "full-stack-developer": {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    shortTitle: "Full Stack Dev",
    tagline: "Design end-to-end web apps, APIs, and databases.",
    suggestedSkills: [
      "HTML",
      "CSS",
      "JavaScript",
      "TypeScript",
      "React",
      "Node.js / Express",
      "REST APIs",
      "SQL / PostgreSQL",
      "Git",
    ],
  },
  "data-scientist-analyst": {
    id: "data-scientist-analyst",
    title: "Data Scientist / Analyst",
    shortTitle: "Data Scientist",
    tagline: "Turn messy datasets into visual stories, experiments, and predictions.",
    suggestedSkills: [
      "Python",
      "SQL",
      "Excel / Spreadsheets",
      "Basic Mathematics",
      "Probability & Statistics",
      "Pandas",
      "Data Visualization",
      "A/B Testing",
    ],
  },
};

export const GENERAL_SUGGESTED_SKILLS = [
  "Python",
  "JavaScript",
  "HTML",
  "CSS",
  "SQL",
  "Basic Mathematics",
  "Git",
  "Java / C++",
  "Linux",
] as const;

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "persona-not-sure",
    badge: "1",
    label: "B.Tech 2nd Yr · \"Not Sure\"",
    summary: "Brief Example 1 — Undecided student exploring AI & problem solving",
    profile: {
      education: "B.Tech Computer Science",
      year: "2nd Year",
      interests: ["Artificial Intelligence", "Problem Solving"],
      skills: [
        { name: "Python", level: "Intermediate" },
        { name: "Basic Mathematics", level: "Beginner" },
      ],
      hoursPerWeek: 10,
      timelineWeeks: 12,
      targetRoleMode: "not-sure",
    },
  },
  {
    id: "persona-fullstack",
    badge: "2",
    label: "Full Stack · Beginner",
    summary: "Brief Example 2 — Frontend basics ready for backend & APIs (with pre-ticked progress)",
    profile: {
      education: "B.Tech Information Technology",
      year: "3rd Year",
      interests: ["Web Apps", "Cloud & APIs"],
      skills: [
        { name: "HTML", level: "Intermediate" },
        { name: "CSS", level: "Intermediate" },
        { name: "JavaScript", level: "Beginner" },
      ],
      hoursPerWeek: 8,
      timelineWeeks: 10,
      targetRoleMode: "curated",
      targetRoleId: "full-stack-developer",
    },
    presetCompletedTaskIds: ["fs-w1-t1", "fs-w1-t2"],
  },
  {
    id: "persona-aiml",
    badge: "3",
    label: "AI/ML · 10 hrs/wk",
    summary: "Brief Example 3 — Time-budgeted 12-week AI/ML Engineer roadmap",
    profile: {
      education: "B.Tech Computer Science",
      year: "3rd Year",
      interests: ["Artificial Intelligence", "Data & Analytics"],
      skills: [
        { name: "Python", level: "Intermediate" },
        { name: "Basic Mathematics", level: "Beginner" },
      ],
      hoursPerWeek: 10,
      timelineWeeks: 12,
      targetRoleMode: "curated",
      targetRoleId: "ai-ml-engineer",
    },
  },
];

export function getProfileRoleLabel(profile: {
  targetRoleMode: "curated" | "not-sure" | "custom";
  targetRoleId?: CuratedRoleId;
  customRole?: string;
}): string {
  if (profile.targetRoleMode === "not-sure") {
    return "Not sure (Career Explorer)";
  }
  if (profile.targetRoleMode === "custom") {
    return profile.customRole?.trim() || "Custom Role";
  }
  if (profile.targetRoleId && CURATED_ROLES[profile.targetRoleId]) {
    return CURATED_ROLES[profile.targetRoleId].title;
  }
  return "Select a role";
}
