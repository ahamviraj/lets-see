import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { z } from "zod";
import { generateStructuredJson } from "@/lib/gemini";
import { getCached, hashPayload, setCached } from "@/lib/cache";
import {
  buildFallbackCompanion,
  COMPANION_STARTERS,
} from "@/lib/companionData";
import type { CompanionCardResponse } from "@/types/career";

export const maxDuration = 30;

const RequestSchema = z.object({
  question: z.string().min(2).max(400),
  view: z.enum(["landing", "workspace"]).default("landing"),
  activeRoleLabel: z.string().max(100).optional(),
  hoursPerWeek: z.number().min(1).max(60).optional(),
  timelineWeeks: z.number().min(1).max(52).optional(),
  currentSkills: z.array(z.string()).max(20).optional(),
});

const CompanionOutputSchema = z.object({
  title: z.string().min(3).max(90),
  answer: z.string().min(15).max(420),
  why: z.string().min(12).max(300),
  tips: z.array(z.string().min(6).max(160)).min(2).max(3),
  actionLabel: z.string().min(4).max(60),
  actionType: z.enum([
    "open-onboarding",
    "start-not-sure",
    "select-curated-role",
    "load-persona",
  ]),
  actionPayload: z.string().optional(),
});

function sanitizeAction(parsed: z.infer<typeof CompanionOutputSchema>): {
  actionType: CompanionCardResponse["actionType"];
  actionPayload?: string;
} {
  if (parsed.actionType === "select-curated-role") {
    const allowed = new Set([
      "ai-ml-engineer",
      "full-stack-developer",
      "data-scientist-analyst",
    ]);
    if (parsed.actionPayload && allowed.has(parsed.actionPayload)) {
      return {
        actionType: "select-curated-role",
        actionPayload: parsed.actionPayload,
      };
    }
    return { actionType: "open-onboarding" };
  }

  if (parsed.actionType === "load-persona") {
    const allowed = new Set([
      "persona-not-sure",
      "persona-fullstack",
      "persona-aiml",
    ]);
    if (parsed.actionPayload && allowed.has(parsed.actionPayload)) {
      return {
        actionType: "load-persona",
        actionPayload: parsed.actionPayload,
      };
    }
    return { actionType: "open-onboarding" };
  }

  return { actionType: parsed.actionType };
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

  const input = parsedInput.data;

  // Serve exact curated starter chips cleanly & instantaneously
  const matchedStarter = COMPANION_STARTERS.find(
    (s) => s.question.trim().toLowerCase() === input.question.trim().toLowerCase()
  );
  if (matchedStarter) {
    return NextResponse.json(matchedStarter.card);
  }

  const cacheKey = `companion:${hashPayload(input)}`;
  const cached = getCached<CompanionCardResponse>(cacheKey);
  if (cached) {
    return NextResponse.json({
      ...cached,
      source: "cache" satisfies CompanionCardResponse["source"],
    });
  }

  const prompt = `
You are "Ask Let's See", the scoped AI Career Companion inside the Let's See career platform.
Answer the student's question as a crisp structured card (NOT a generic chatbot paragraph) and connect it to the next concrete action inside Let's See.

Context:
- Current view: ${input.view}
- Active role target: ${input.activeRoleLabel || "Not selected yet"}
- Weekly pace: ${input.hoursPerWeek ? `${input.hoursPerWeek} hrs/week` : "Unknown"}
- Horizon: ${input.timelineWeeks ? `${input.timelineWeeks} weeks` : "Unknown"}
- Current skills: ${
    input.currentSkills && input.currentSkills.length > 0
      ? input.currentSkills.join(", ")
      : "Not provided yet"
  }

Student Question: "${input.question}"

Rules:
1. "title": short 4-8 word action headline.
2. "answer": practical, honest 2-3 sentences answering the exact question without fluff.
3. "why": explicit reason grounded in career progression / student constraints.
4. "tips": 2 concise, tomorrow-ready bullet tips.
5. Pick one matching "actionType":
   - "start-not-sure" (when student sounds undecided / exploring paths)
   - "select-curated-role" with actionPayload strictly one of: "ai-ml-engineer", "full-stack-developer", "data-scientist-analyst"
   - "load-persona" with actionPayload one of: "persona-not-sure", "persona-fullstack", "persona-aiml"
   - "open-onboarding" (general start)
6. "actionLabel": punchy CTA ending with "→" (under 40 chars).
`.trim();

  try {
    const { data, modelUsed } = await generateStructuredJson({
      prompt,
      systemInstruction:
        "Return strict JSON matching the schema. Keep answers grounded, encouraging, and directly actionable inside Let's See.",
      responseJsonSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          answer: { type: Type.STRING },
          why: { type: Type.STRING },
          tips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          actionLabel: { type: Type.STRING },
          actionType: {
            type: Type.STRING,
            enum: [
              "open-onboarding",
              "start-not-sure",
              "select-curated-role",
              "load-persona",
            ],
          },
          actionPayload: { type: Type.STRING },
        },
        required: ["title", "answer", "why", "tips", "actionLabel", "actionType"],
      },
      validate: (raw) => CompanionOutputSchema.parse(raw),
    });

    const sanitized = sanitizeAction(data);
    const result: CompanionCardResponse = {
      title: data.title,
      answer: data.answer,
      why: data.why,
      tips: data.tips,
      actionLabel: data.actionLabel,
      actionType: sanitized.actionType,
      actionPayload: sanitized.actionPayload,
      source: "gemini",
      modelUsed,
    };
    setCached(cacheKey, result);
    return NextResponse.json(result);
  } catch {
    const fallback = buildFallbackCompanion({
      question: input.question,
      activeRoleLabel: input.activeRoleLabel,
      hoursPerWeek: input.hoursPerWeek,
    });
    setCached(cacheKey, fallback, 1000 * 60 * 5);
    return NextResponse.json(fallback);
  }
}
