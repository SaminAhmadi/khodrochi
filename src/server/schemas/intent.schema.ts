import "server-only";
import { z } from "zod";
import { searchFiltersSchema } from "@/lib/schemas/car.schema";

/**
 * LLM structured-output contract (PRD FR-10 & FR-11).
 * Notice: no computed numbers (dealScore, marketAvg, listing counts) exist here;
 * deterministic code in `src/lib/` computes all numerical facts.
 */
export const searchIntentSchema = z.object({
  intent: z.literal("search"),
  filters: searchFiltersSchema,
});

export const compareIntentSchema = z.object({
  intent: z.literal("compare"),
  // Supports both comparing listings of one model (e.g. "آگهی‌های تارا") and 2-4 distinct models.
  targets: z.array(z.string().trim().min(1)).min(1).max(4),
  focus: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .nullish()
    .transform((value) => value ?? undefined),
});

export const qaIntentSchema = z.object({
  intent: z.literal("qa"),
  topic: z.string().trim().min(1).max(200),
});

export const offTopicIntentSchema = z.object({
  intent: z.literal("off_topic"),
  reason: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .nullish()
    .transform((value) => value ?? undefined),
});

export const intentSchema = z.discriminatedUnion("intent", [
  searchIntentSchema,
  compareIntentSchema,
  qaIntentSchema,
  offTopicIntentSchema,
]);
export type IntentOutput = z.infer<typeof intentSchema>;

export type IntentParseResult =
  | { ok: true; data: IntentOutput }
  | { ok: false; errorSummary: string };

/**
 * Validates raw LLM JSON against `intentSchema` and returns a concise error summary
 * suitable for feeding into a single structured-output retry (PRD FR-10).
 */
export function parseIntentOutput(raw: unknown): IntentParseResult {
  const parsed = intentSchema.safeParse(raw);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }

  const errorSummary = parsed.error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "root";
      return `${path}: ${issue.message}`;
    })
    .join("; ");

  return { ok: false, errorSummary };
}

/**
 * Graceful fallback when LLM intent classification fails after one retry (PRD FR-10).
 */
export function createFallbackQaIntent(userMessage: string): IntentOutput {
  const cleaned = userMessage.trim().slice(0, 200);
  return {
    intent: "qa",
    topic: cleaned.length > 0 ? cleaned : "سؤال عمومی درباره خودرو",
  };
}

/**
 * Generates a JSON Schema from `intentSchema` using Zod v4's built-in serializer
 * for OpenRouter/OpenAI structured-output requests.
 */
export function getIntentJsonSchema(): Record<string, unknown> {
  return z.toJSONSchema(intentSchema, {
    io: "input",
    target: "draft-2020-12",
  }) as Record<string, unknown>;
}
