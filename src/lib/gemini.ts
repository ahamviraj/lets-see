import { GoogleGenAI } from "@google/genai";

/**
 * Verified free-tier model fallback chain (empirically tested against AI Studio key).
 * Fast Lite models run first to stay comfortably inside free-tier RPM and serverless timeouts.
 */
export const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-4-hydrogen",
] as const;

export type GeminiModelName = (typeof GEMINI_MODELS)[number];

let cachedClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}

export interface StructuredGenResult<T> {
  data: T;
  modelUsed: string;
  source: "gemini" | "fallback";
}

/**
 * Calls Gemini with strict JSON schema output across the free-tier fallback chain.
 * Throws only if every model fails or validation fails, allowing routes to invoke
 * their deterministic rule-based fallback cleanly.
 */
export async function generateStructuredJson<T>(params: {
  prompt: string;
  systemInstruction?: string;
  responseJsonSchema: Record<string, unknown>;
  validate: (raw: unknown) => T;
  models?: readonly string[];
}): Promise<{ data: T; modelUsed: string }> {
  const client = getClient();
  if (!client) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const modelsToTry = params.models ?? GEMINI_MODELS;
  let lastError: unknown;

  for (const model of modelsToTry) {
    try {
      const response = await client.models.generateContent({
        model,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: "application/json",
          responseJsonSchema: params.responseJsonSchema,
          temperature: 0.35,
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error(`Empty response from ${model}`);
      }
      const parsed = JSON.parse(text);
      const validated = params.validate(parsed);
      return { data: validated, modelUsed: model };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("All Gemini models failed");
}
