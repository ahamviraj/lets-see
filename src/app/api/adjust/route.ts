import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { getProfileRoleLabel } from "@/data/roles";
import { buildFallbackAdjust, clampBlockHours } from "@/lib/planFallback";
import type { AdjustPlanResponse, RoadmapBlock, StudentProfile } from "@/types/career";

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
  currentWeeks: z.array(
    z.object({
      id: z.string(),
      range: z.string(),
      focus: z.string(),
      hoursPerWeek: z.number(),
      totalHours: z.number(),
      milestone: z.string(),
      tasks: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          estimatedHours: z.number(),
          resourceLabel: z.string(),
          resourceUrl: z.string(),
        })
      ),
    })
  ),
  completedTaskIds: z.array(z.string()).default([]),
  newHoursPerWeek: z.number().min(2).max(40),
  missedWeeks: z.number().min(0).max(8).default(0),
  note: z.string().max(300).default(""),
});

const AdjustJsonSchema = z.object({
  summaryOfChanges: z.string().min(10),
  why: z.string().min(10),
  updatedWeeks: z
    .array(
      z.object({
        id: z.string(),
        range: z.string(),
        focus: z.string(),
        hoursPerWeek: z.number().min(1),
        totalHours: z.number().min(1),
        milestone: z.string(),
        tasks: z
          .array(
            z.object({
              id: z.string(),
              title: z.string(),
              estimatedHours: z.number().min(1),
              resourceLabel: z.string(),
              resourceUrl: z.string().url(),
            })
          )
          .min(1),
      })
    )
    .min(1),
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
  const currentWeeks = parsed.data.currentWeeks as RoadmapBlock[];
  const { completedTaskIds, newHoursPerWeek, missedWeeks, note } = parsed.data;

  const completedSet = new Set(completedTaskIds);
  const roleTitle = getProfileRoleLabel(profile);

  const prompt = `
Re-plan the remaining learning roadmap for a student targeting "${roleTitle}".

CHANGE REQUEST:
- Previous weekly hours: ${profile.hoursPerWeek} hrs/week -> New weekly hours: ${newHoursPerWeek} hrs/week
- Missed weeks to absorb: ${missedWeeks} week(s)
- Student note: ${note || "Re-balance remaining uncompleted tasks realistically."}
- Completed task IDs (KEEP these exact IDs and titles intact in their blocks): ${
    completedTaskIds.length > 0 ? completedTaskIds.join(", ") : "None yet"
  }

CURRENT ROADMAP JSON:
${JSON.stringify(currentWeeks)}

RULES:
1. Preserve completed tasks (with their exact IDs) so progress ticks stay intact.
2. Re-balance, compress, or reprioritize uncompleted tasks so no block exceeds ${newHoursPerWeek} hrs/week across its weeks.
3. Keep all resourceUrl values as stable https:// official documentation pages.
4. Provide a crisp "summaryOfChanges" (1-2 sentences) and an explicit "why" explaining the trade-off made (e.g., what got compressed or prioritized).
`.trim();

  try {
    const { data, modelUsed } = await generateStructuredJson({
      prompt,
      systemInstruction:
        "You are an adaptive study-plan coach. Return strict JSON matching the schema and preserve completed task IDs.",
      responseJsonSchema: {
        type: Type.OBJECT,
        properties: {
          summaryOfChanges: { type: Type.STRING },
          why: { type: Type.STRING },
          updatedWeeks: {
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
        },
        required: ["summaryOfChanges", "why", "updatedWeeks"],
      },
      validate: (raw) => AdjustJsonSchema.parse(raw),
    });

    // Guarantee completed task IDs stay preserved even if model altered an ID
    const preservedWeeks = data.updatedWeeks.map((block, idx) => {
      const origBlock = currentWeeks[idx];
      if (!origBlock) return block;
      const missingCompleted = origBlock.tasks.filter(
        (t) =>
          completedSet.has(t.id) &&
          !block.tasks.some((nt) => nt.id === t.id)
      );
      return missingCompleted.length > 0
        ? { ...block, tasks: [...missingCompleted, ...block.tasks] }
        : block;
    });

    const result: AdjustPlanResponse = {
      summaryOfChanges: data.summaryOfChanges,
      why: data.why,
      updatedHoursPerWeek: newHoursPerWeek,
      updatedWeeks: clampBlockHours(preservedWeeks, newHoursPerWeek),
      source: "gemini",
      modelUsed,
    };

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      buildFallbackAdjust({
        profile,
        currentWeeks,
        completedTaskIds,
        newHoursPerWeek,
        missedWeeks,
        note,
      })
    );
  }
}
