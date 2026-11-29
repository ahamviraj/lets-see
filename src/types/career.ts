export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export interface RatedSkill {
  name: string;
  level: SkillLevel;
}

export type CuratedRoleId =
  | "ai-ml-engineer"
  | "full-stack-developer"
  | "data-scientist-analyst";

export type TargetRoleMode = "curated" | "not-sure" | "custom";

export interface StudentProfile {
  education: string;
  year: string;
  interests: string[];
  skills: RatedSkill[];
  hoursPerWeek: number;
  timelineWeeks: number;
  targetRoleMode: TargetRoleMode;
  targetRoleId?: CuratedRoleId;
  customRole?: string;
}

export interface CuratedRoleMeta {
  id: CuratedRoleId;
  title: string;
  shortTitle: string;
  tagline: string;
  suggestedSkills: string[];
}

export interface DemoPersona {
  id: string;
  badge: string;
  label: string;
  summary: string;
  profile: StudentProfile;
  presetCompletedTaskIds?: string[];
}

export type JourneyStage = 1 | 2 | 3;
