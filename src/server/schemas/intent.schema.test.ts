import { describe, expect, it } from "vitest";
import {
  createFallbackQaIntent,
  getIntentJsonSchema,
  parseIntentOutput,
} from "./intent.schema";

describe("parseIntentOutput", () => {
  it("accepts a valid search intent with nullish optional filters", () => {
    const result = parseIntentOutput({
      intent: "search",
      filters: {
        city: "تهران",
        gearbox: "automatic",
        maxPriceToman: 1_000_000_000,
        bodyCondition: "clean",
        brand: null,
        model: null,
      },
    });

    expect(result.ok).toBe(true);
    if (result.ok && result.data.intent === "search") {
      expect(result.data.filters.city).toBe("تهران");
      expect(result.data.filters.brand).toBeUndefined();
    }
  });

  it("accepts compare, qa, and off_topic discriminated branches", () => {
    expect(
      parseIntentOutput({
        intent: "compare",
        targets: ["تارا اتومات", "دنا پلاس اتومات"],
        focus: "ارزش خرید",
      }).ok,
    ).toBe(true);

    expect(
      parseIntentOutput({
        intent: "qa",
        topic: "مقایسه ۲۰۷ و کوییک در ترافیک",
      }).ok,
    ).toBe(true);

    expect(
      parseIntentOutput({
        intent: "off_topic",
        reason: "دستور آشپزی مرتبط با خودرو نیست",
      }).ok,
    ).toBe(true);
  });

  it("returns a concise errorSummary for unknown intents or missing required fields", () => {
    const unknownIntent = parseIntentOutput({ intent: "buy_now" });
    expect(unknownIntent.ok).toBe(false);
    if (!unknownIntent.ok) {
      expect(unknownIntent.errorSummary).toContain("intent");
    }

    const emptyCompare = parseIntentOutput({ intent: "compare", targets: [] });
    expect(emptyCompare.ok).toBe(false);
    if (!emptyCompare.ok) {
      expect(emptyCompare.errorSummary).toContain("targets");
    }
  });
});

describe("createFallbackQaIntent", () => {
  it("returns a valid qa intent clamped to 200 characters", () => {
    const fallback = createFallbackQaIntent("   " + "ب".repeat(250));
    expect(fallback.intent).toBe("qa");
    if (fallback.intent === "qa") {
      expect(fallback.topic.length).toBe(200);
    }
  });

  it("uses a default Persian topic when user message is blank", () => {
    expect(createFallbackQaIntent("   ")).toEqual({
      intent: "qa",
      topic: "سؤال عمومی درباره خودرو",
    });
  });
});

describe("getIntentJsonSchema", () => {
  it("serializes the discriminated union to a JSON Schema object", () => {
    const jsonSchema = getIntentJsonSchema();
    expect(jsonSchema).toBeTypeOf("object");
    expect(Array.isArray(jsonSchema.oneOf) || Array.isArray(jsonSchema.anyOf)).toBe(
      true,
    );
  });
});
