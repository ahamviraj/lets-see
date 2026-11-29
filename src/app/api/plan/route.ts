import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { getCached, hashPayload, setCached } from "@/lib/cache";
import { CURATED_ROLE_BANK } from "@/data/curatedBank";
import { getProfileRoleLabel } from "@/data/roles";
import { buildFallbackPlan, clampBlockHours } from "@/lib/planFallback";
import type {
  CareerPlanResponse,
  QuizCalibrationSummary,
  StudentProfile,
} from "@/types/career";

export const maxDuration = 30;

const RequestSchema = z.object({
  profile: z.object({
    education: z.string().min(1),
    year: z.string().min(1),
    interests: z.array(z.string()).default([]),
    skills: z
      .array(
        z.object({
          name: z.string(),
          level: z.enum(["Beginner", "Intermediate", "Advanced"]),
        })
      )
      .default([]),
    hoursPerWeek: z.number().min(1).max(60),
    timelineWeeks: z.number().min(1).max(52),
    targetRoleMode: z.enum(["curated", "not-sure", "custom"]),
    targetRoleId: z
      .enum([
        "ai-ml-engineer",
        "full-stack-developer",
        "data-scientist-analyst",
      ])
      .optional(),
    customRole: z.string().optional(),
  }),
  calibration: z
    .object({
      skipped: z.boolean(),
      totalCorrect: z.number(),
      totalQuestions: z.number(),
      answers: z.record(z.string(), z.number()),
      calibratedSkills: z.array(
        z.object({
          skill: z.string(),
          selfLevel: z.enum(["Beginner", "Intermediate", "Advanced", "Not Listed"]),
          quizCorrect: z.number(),
          quizTotal: z.number(),
          calibratedLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
          why: z.string(),
        })
      ),
      overallWhy: z.string(),
    })
    .nullable()
    .optional(),
});

const PlanJsonSchema = z.object({
  readinessPct: z.number().min(5).max(99),
  readinessHeadline: z.string().min(4),
  readinessSummary: z.string().min(10),
  why: z.string().min(10),
  tomorrowAction: z.object({
    title: z.string().min(4),
    description: z.string().min(10),
    estimatedMinutes: z.number().min(15).max(120),
    resourceLabel: z.string().min(2),
    resourceUrl: z.string().url(),
  }),
  skillsHave: z.array(
    z.object({
      name: z.string(),
      level: z.enum(["Beginner", "Intermediate", "Advanced"]),
      why: z.string(),
    })
  ),
  skillsPartial: z.array(
    z.object({
      name: z.string(),
      targetLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
      why: z.string(),
    })
  ),
  skillsMissing: z.array(
    z.object({
      priorityRank: z.number().min(1),
      name: z.string(),
      targetLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
      why: z.string(),
    })
  ),
  weeks: z
    .array(
      z.object({
        id: z.string().min(2),
        range: z.string().min(3),
        focus: z.string().min(3),
        hoursPerWeek: z.number().min(1),
        totalHours: z.number().min(1),
        milestone: z.string().min(5),
        tasks: z
          .array(
            z.object({
              id: z.string().min(2),
              title: z.string().min(5),
              estimatedHours: z.number().min(1),
              resourceLabel: z.string().min(2),
              resourceUrl: z.string().url(),
            })
          )
          .min(1)
          .max(4),
      })
    )
    .min(2)
    .max(5),
  projects: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        level: z.enum(["Beginner", "Intermediate", "Advanced"]),
        summary: z.string(),
        milestones: z.array(z.string()).min(2).max(4),
      })
    )
    .min(2)
    .max(3),
});

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const profile = parsed.data.profile as StudentProfile;
  const calibration = (parsed.data.calibration ?? null) as QuizCalibrationSummary | null;
  const isCustomRole = profile.targetRoleMode === "custom";
  const roleTitle = getProfileRoleLabel(profile);

  const cacheKey = `plan:${hashPayload({ profile, calibration })}`;
  const cached = getCached<CareerPlanResponse>(cacheKey);
  if (cached) {
    return NextResponse.json({ ...cached, source: "cache" satisfies CareerPlanResponse["source"] });
  }

  const curatedBank =
    !isCustomRole && profile.targetRoleId
      ? CURATED_ROLE_BANK[profile.targetRoleId]
      : null;

  const curatedContext = curatedBank
    ? `
CURATED ROLE MATRIX (${curatedBank.title}):
Skills & Stable Landing Page Resources:
${curatedBank.skills
  .map((s) => `- ${s.name} (target: ${s.targetLevel}) | resource: "${s.resource.label}" -> ${s.resource.url}`)
  .join("\n")}

Curated Project Templates (adapt to student's calibrated level):
${curatedBank.projects
  .map((p) => `- [${p.level}] ${p.title}: ${p.summary}`)
  .join("\n")}
`.trim()
    : `
CUSTOM ROLE (${roleTitle}):
This role is outside the curated bank. Use ONLY stable, well-known official documentation homepages (e.g. https://roadmap.sh/, https://docs.python.org/3/, https://developer.mozilla.org/, https://owasp.org/, https://kubernetes.io/docs/home/) — NEVER invent deep blog URLs.
`.trim();

  const calibrationText = calibration
    ? calibration.skipped
      ? "Diagnostic Quiz: Skipped by student."
      : `Diagnostic Quiz (${calibration.totalCorrect}/${calibration.totalQuestions} correct):
${calibration.calibratedSkills
  .map(
    (c) =>
      `- ${c.skill}: self=${c.selfLevel}, quiz=${c.quizCorrect}/${c.quizTotal} -> calibrated=${c.calibratedLevel} (${c.why})`
  )
  .join("\n")}`
    : "No diagnostic quiz taken (custom role).";

  const prompt = `
Build a personalised skill-gap diagnosis, time-budgeted weekly roadmap, and 2-3 practical portfolio projects for this student.

STUDENT PROFILE:
- Education: ${profile.education} (${profile.year})
- Interests: ${profile.interests.join(", ") || "General tech"}
- Target Role: ${roleTitle}
- Self-Rated Skills: ${
    profile.skills.length > 0
      ? profile.skills.map((s) => `${s.name} (${s.level})`).join(", ")
      : "None listed (beginner)"
  }
- Weekly Time Budget: ${profile.hoursPerWeek} hours/week
- Target Timeline: ${profile.timelineWeeks} weeks (split into 3 or 4 progressive week blocks covering Weeks 1..${profile.timelineWeeks})

${calibrationText}

${curatedContext}

MANDATORY RULES:
1. Every item in skillsHave, skillsPartial, skillsMissing, and top-level "why" MUST explain WHY based on the student's profile & calibration.
2. Weekly blocks MUST NOT exceed ${profile.hoursPerWeek} hours/week. Each block needs 2-3 concrete micro-deliverable tasks with estimatedHours summing to <= (block_weeks * ${profile.hoursPerWeek}), plus 1 concrete milestone.
3. For Full Stack Developer, prefix first block task IDs cleanly as "fs-w1-t1", "fs-w1-t2" etc.
4. "tomorrowAction" must be a realistic 30-60 minute concrete step the student can execute tomorrow morning.
5. Every resourceUrl must be a valid https:// stable landing page URL from the curated list above (or official docs root).
`.trim();

  try {
    const { data, modelUsed } = await generateStructuredJson({
      prompt,
      systemInstruction:
        "You are an expert engineering mentor. Return strict JSON matching the schema. Be concrete, realistic, and never invent broken deep URLs.",
      responseJsonSchema: {
        type: Type.OBJECT,
        properties: {
          readinessPct: { type: Type.INTEGER },
          readinessHeadline: { type: Type.STRING },
          readinessSummary: { type: Type.STRING },
          why: { type: Type.STRING },
          tomorrowAction: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              estimatedMinutes: { type: Type.INTEGER },
              resourceLabel: { type: Type.STRING },
              resourceUrl: { type: Type.STRING },
            },
            required: [
              "title",
              "description",
              "estimatedMinutes",
              "resourceLabel",
              "resourceUrl",
            ],
          },
          skillsHave: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                level: { type: Type.STRING, enum: ["Beginner", "Intermediate", "Advanced"] },
                why: { type: Type.STRING },
              },
              required: ["name", "level", "why"],
            },
          },
          skillsPartial: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                targetLevel: { type: Type.STRING, enum: ["Beginner", "Intermediate", "Advanced"] },
                why: { type: Type.STRING },
              },
              required: ["name", "targetLevel", "why"],
            },
          },
          skillsMissing: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                priorityRank: { type: Type.INTEGER },
                name: { type: Type.STRING },
                targetLevel: { type: Type.STRING, enum: ["Beginner", "Intermediate", "Advanced"] },
                why: { type: Type.STRING },
              },
              required: ["priorityRank", "name", "targetLevel", "why"],
            },
          },
          weeks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                range: { type: Type.STRING },
                focus: { type: Type.STRING },
                hoursPerWeek: { type: Type.INTEGER },
                totalHours: { type: Type.INTEGER },
                milestone: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      estimatedHours: { type: Type.INTEGER },
                      resourceLabel: { type: Type.STRING },
                      resourceUrl: { type: Type.STRING },
                    },
                    required: [
                      "id",
                      "title",
                      "estimatedHours",
                      "resourceLabel",
                      "resourceUrl",
                    ],
                  },
                },
              },
              required: [
                "id",
                "range",
                "focus",
                "hoursPerWeek",
                "totalHours",
                "milestone",
                "tasks",
              ],
            },
          },
          projects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                level: { type: Type.STRING, enum: ["Beginner", "Intermediate", "Advanced"] },
                summary: { type: Type.STRING },
                milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["id", "title", "level", "summary", "milestones"],
            },
          },
        },
        required: [
          "readinessPct",
          "readinessHeadline",
          "readinessSummary",
          "why",
          "tomorrowAction",
          "skillsHave",
          "skillsPartial",
          "skillsMissing",
          "weeks",
          "projects",
        ],
      },
      validate: (raw) => PlanJsonSchema.parse(raw),
    });

    const prefix =
      profile.targetRoleId === "full-stack-developer"
        ? "fs"
        : profile.targetRoleId === "ai-ml-engineer"
        ? "aiml"
        : profile.targetRoleId === "data-scientist-analyst"
        ? "ds"
        : "custom";

    const normalizedWeeks = data.weeks.map((block, bIdx) => ({
      ...block,
      id: `${prefix}-w${bIdx + 1}`,
      tasks: block.tasks.map((task, tIdx) => ({
        ...task,
        id: `${prefix}-w${bIdx + 1}-t${tIdx + 1}`,
      })),
    }));

    const result: CareerPlanResponse = {
      roleTitle,
      isCustomRole,
      ...data,
      weeks: clampBlockHours(normalizedWeeks, profile.hoursPerWeek),
      source: "gemini",
      modelUsed,
    };

    setCached(cacheKey, result);
    return NextResponse.json(result);
  } catch {
    const fallback = buildFallbackPlan(profile, calibration);
    setCached(cacheKey, fallback, 1000 * 60 * 5);
    return NextResponse.json(fallback);
  }
}
