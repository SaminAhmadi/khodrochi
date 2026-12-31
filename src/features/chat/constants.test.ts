import { describe, expect, it } from "vitest";
import { LANDING_SUGGESTIONS, TYPEWRITER_PLACEHOLDERS } from "./constants";
import { buildMockReply } from "./lib/mockResponder";

describe("landing copy (Decision 0015)", () => {
  it("uses late-1405 realistic Toman budgets in the search tile and typewriter placeholders", () => {
    expect(LANDING_SUGGESTIONS[0]?.prompt).toBe(
      "اتومات بی‌رنگ زیر ۴ میلیارد تو تهران",
    );
    expect(TYPEWRITER_PLACEHOLDERS).toContain(
      "یه ماشین اتومات بی‌رنگ زیر ۴ میلیارد…",
    );
    expect(TYPEWRITER_PLACEHOLDERS).toContain("با ۲ میلیارد چی بخرم؟");
  });
});

describe("buildMockReply", () => {
  it("classifies search prompts, extracts SearchFilters, and returns M2 summary prose", () => {
    const result = buildMockReply("اتومات بی‌رنگ زیر ۴ میلیارد تو تهران");
    expect(result.intent).toBe("search");
    expect(result.filters).toEqual({
      city: "تهران",
      gearbox: "automatic",
      bodyCondition: "clean",
      maxPriceToman: 4_000_000_000,
    });
    expect(result.reply).toContain("بررسی کردم");
    expect(result.reply).toContain("تهران");
    expect(result.reply).not.toContain("فاز جستجو");
  });

  it("routes budget questions like 'با ۲ میلیارد چی بخرم؟' to search with maxPriceToman", () => {
    const result = buildMockReply("با ۲ میلیارد چی بخرم؟");
    expect(result.intent).toBe("search");
    expect(result.filters).toEqual({
      maxPriceToman: 2_000_000_000,
    });
    expect(result.reply).toContain("تا ۲ میلیارد");
  });

  it("supports open search prompts without specific filter chips", () => {
    const result = buildMockReply("لیست همه ماشین‌ها رو نشون بده");
    expect(result.intent).toBe("search");
    expect(result.filters).toEqual({});
    expect(result.reply).toContain("فهرست کردم");
  });

  it("classifies compare prompts", () => {
    const result = buildMockReply("آگهی‌های تارا اتومات رو مقایسه کن");
    expect(result.intent).toBe("compare");
    expect(result.filters).toBeUndefined();
    expect(result.reply).toContain("میانگین قیمت بازار");
  });

  it("classifies advisory car Q&A prompts and filterless questions", () => {
    const trafficQa = buildMockReply("۲۰۷ بهتره یا کوییک برای ترافیک؟");
    expect(trafficQa.intent).toBe("qa");
    expect(trafficQa.reply).toContain("پژو ۲۰۷");

    const openQuestion = buildMockReply("این آگهی گرون نیست؟");
    expect(openQuestion.intent).toBe("qa");
    expect(openQuestion.filters).toBeUndefined();
  });

  it("classifies off-topic prompts with the friendly guardrail reply", () => {
    const result = buildMockReply("طرز تهیه قورمه‌سبزی");
    expect(result.intent).toBe("off_topic");
    expect(result.reply).toContain("این مسیر به ماشین نمی‌رسه");
  });
});
