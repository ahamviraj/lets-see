import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { getCached, hashPayload, setCached } from "@/lib/cache";
import type {
  CuratedRoleId,
  ExploreResponse,
  ExploreRoleRecommendation,
} from "@/types/career";

export const maxDuration = 30;

const RequestSchema = z.object({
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
});

const ExploreItemSchema = z.object({
  roleId: z.enum([
    "ai-ml-engineer",
    "full-stack-developer",
    "data-scientist-analyst",
    "custom",
  ]),
  title: z.string().min(2),
  fitScore: z.number().min(40).max(99),
  tagline: z.string().min(5),
  why: z.string().min(10),
  coreSkills: z.array(z.string()).min(3).max(6),
  starterAction: z.string().min(8),
});

const ExploreResponseSchema = z.object({
  roles: z.array(ExploreItemSchema).min(2).max(3),
});

function buildFallbackExplore(profile: z.infer<typeof RequestSchema>): ExploreRoleRecommendation[] {
  const interestsText = profile.interests.join(" ").toLowerCase();
  const skillsText = profile.skills.map((s) => s.name.toLowerCase()).join(" ");
  const hasAI =
    interestsText.includes("ai") ||
    interestsText.includes("intelligence") ||
    interestsText.includes("problem");
  const hasWeb =
    interestsText.includes("web") ||
    interestsText.includes("ui") ||
    interestsText.includes("cloud") ||
    skillsText.includes("html") ||
    skillsText.includes("javascript") ||
    skillsText.includes("react");
  const hasData =
    interestsText.includes("data") ||
    interestsText.includes("analytics") ||
    skillsText.includes("sql") ||
    skillsText.includes("pandas");
  const hasPython = skillsText.includes("python");

  const candidates: ExploreRoleRecommendation[] = [
    {
      roleId: "ai-ml-engineer" as CuratedRoleId,
      title: "AI / ML Engineer",
      fitScore: hasAI ? (hasPython ? 92 : 87) : hasPython ? 81 : 73,
      tagline: "Build, evaluate, and ship intelligent models into real products.",
      why: hasAI
        ? `Matches your interest in ${profile.interests.slice(0, 2).join(" & ") || "AI"} and builds naturally on ${hasPython ? "your Python base" : "structured problem solving"} within ${profile.hoursPerWeek} hrs/wk.`
        : `Strong career leverage for ${profile.education} (${profile.year}) if you want to combine Python with applied intelligence.`,
      coreSkills: ["Python", "Statistics", "Linear Algebra", "Scikit-learn"],
      starterAction: "Complete a beginner tabular classification project using Python & scikit-learn.",
    },
    {
      roleId: "data-scientist-analyst" as CuratedRoleId,
      title: "Data Scientist / Analyst",
      fitScore: hasData ? 90 : hasAI || hasPython ? 86 : 75,
      tagline: "Turn messy datasets into visual stories, experiments, and predictions.",
      why: `Fastest path to tangible portfolio notebooks using ${hasPython ? "Python" : "SQL & spreadsheets"} + basic maths across a ${profile.timelineWeeks}-week horizon.`,
      coreSkills: ["SQL", "Pandas", "EDA & Plots", "Probability"],
      starterAction: "Explore one public Kaggle CSV in Pandas and summarize 3 actionable findings.",
    },
    {
      roleId: "full-stack-developer" as CuratedRoleId,
      title: "Full Stack Developer",
      fitScore: hasWeb ? 93 : 74,
      tagline: "Design end-to-end web apps, APIs, and databases.",
      why: hasWeb
        ? `Directly leverages your interest in ${profile.interests.join(", ")} and existing web foundations for high internship demand.`
        : `High internship availability for ${profile.year} students; lets you ship interactive web products and APIs quickly.`,
      coreSkills: ["TypeScript", "React / Next.js", "REST APIs", "PostgreSQL"],
      starterAction: "Build a 2-endpoint REST API + responsive frontend task tracker.",
    },
  ];

  return candidates.sort((a, b) => b.fitScore - a.fitScore);
}

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsedInput = RequestSchema.safeParse(rawBody);
  if (!parsedInput.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsedInput.error.flatten() },
      { status: 400 }
    );
  }

  const profile = parsedInput.data;
  const cacheKey = `explore:${hashPayload(profile)}`;
  const cached = getCached<ExploreResponse>(cacheKey);
  if (cached) {
    return NextResponse.json({ ...cached, source: "cache" satisfies ExploreResponse["source"] });
  }

  const prompt = `
You are an expert tech career advisor for university students and fresh graduates.
Recommend exactly 3 ranked tech career paths for this undecided student ("Not sure" career goal).

Student Profile:
- Education: ${profile.education} (${profile.year})
- Interests: ${profile.interests.join(", ") || "General technology"}
- Current Self-Rated Skills: ${
    profile.skills.length > 0
      ? profile.skills.map((s) => `${s.name} (${s.level})`).join(", ")
      : "Complete beginner (no prior technical skills listed)"
  }
- Available Time: ${profile.hoursPerWeek} hours/week for ${profile.timelineWeeks} weeks

Rules:
1. Prefer matching from our 3 deeply supported curated roleIds when relevant: "ai-ml-engineer", "full-stack-developer", "data-scientist-analyst". Only use "custom" if none of those 3 fit.
2. Every recommendation MUST include a specific, personal "why" referencing their exact degree/year, interests, existing skills, and time budget.
3. "starterAction" must be a concrete task they can do tomorrow morning (not generic advice).
4. Rank from highest fitScore (65-96) to lowest.
`.trim();

  try {
    const { data, modelUsed } = await generateStructuredJson({
      prompt,
      systemInstruction:
        "Return strict JSON matching the schema. Keep every explanation concise, encouraging, and grounded in the student's actual profile.",
      responseJsonSchema: {
        type: Type.OBJECT,
        properties: {
          roles: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                roleId: {
                  type: Type.STRING,
                  enum: [
                    "ai-ml-engineer",
                    "full-stack-developer",
                    "data-scientist-analyst",
                    "custom",
                  ],
                },
                title: { type: Type.STRING },
                fitScore: { type: Type.INTEGER },
                tagline: { type: Type.STRING },
                why: { type: Type.STRING },
                coreSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                starterAction: { type: Type.STRING },
              },
              required: [
                "roleId",
                "title",
                "fitScore",
                "tagline",
                "why",
                "coreSkills",
                "starterAction",
              ],
            },
          },
        },
        required: ["roles"],
      },
      validate: (raw) => ExploreResponseSchema.parse(raw),
    });

    const result: ExploreResponse = {
      roles: data.roles.sort((a, b) => b.fitScore - a.fitScore),
      source: "gemini",
      modelUsed,
    };
    setCached(cacheKey, result);
    return NextResponse.json(result);
  } catch {
    const fallback: ExploreResponse = {
      roles: buildFallbackExplore(profile),
      source: "fallback",
      modelUsed: "deterministic-fallback",
    };
    setCached(cacheKey, fallback, 1000 * 60 * 5);
    return NextResponse.json(fallback);
  }
}
