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

export interface ResourceLink {
  label: string;
  url: string;
}

export interface RoleSkillSpec {
  name: string;
  targetLevel: SkillLevel;
  weight: number; // 1-3 importance
  resource: ResourceLink;
  tomorrowTask: string;
}

export interface QuizQuestion {
  id: string;
  skill: string;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ProjectTemplate {
  id: string;
  title: string;
  level: SkillLevel;
  summary: string;
  milestones: string[];
}

export interface CuratedRoleBank {
  id: CuratedRoleId;
  title: string;
  skills: RoleSkillSpec[];
  quiz: QuizQuestion[];
  projects: ProjectTemplate[];
}

export interface ExploreRoleRecommendation {
  roleId: CuratedRoleId | "custom";
  title: string;
  fitScore: number;
  tagline: string;
  why: string;
  coreSkills: string[];
  starterAction: string;
}

export interface ExploreResponse {
  roles: ExploreRoleRecommendation[];
  source: "gemini" | "fallback" | "cache";
  modelUsed?: string;
}

export interface CalibratedSkillResult {
  skill: string;
  selfLevel: SkillLevel | "Not Listed";
  quizCorrect: number;
  quizTotal: number;
  calibratedLevel: SkillLevel;
  why: string;
}

export interface QuizCalibrationSummary {
  skipped: boolean;
  totalCorrect: number;
  totalQuestions: number;
  answers: Record<string, number>;
  calibratedSkills: CalibratedSkillResult[];
  overallWhy: string;
}
