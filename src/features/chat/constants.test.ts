import { describe, expect, it } from "vitest";
import { buildMockReply, PLATFORM_SOURCES } from "./constants";

describe("PLATFORM_SOURCES", () => {
  it("lists all four Iranian car platforms including khodro45", () => {
    expect(PLATFORM_SOURCES.map((source) => source.id)).toEqual([
      "divar",
      "bama",
      "sheypoor",
      "khodro45",
    ]);
    expect(PLATFORM_SOURCES.map((source) => source.label)).toContain("خودرو ۴۵");
  });
});

describe("buildMockReply", () => {
  it("classifies search prompts", () => {
    const result = buildMockReply("اتومات بی‌رنگ زیر ۱ میلیارد تو تهران");
    expect(result.intent).toBe("search");
    expect(result.reply).toContain("فاز جستجو");
    expect(result.reply).toContain("خودرو ۴۵");
  });

  it("classifies compare prompts", () => {
    const result = buildMockReply("آگهی‌های تارا اتومات رو مقایسه کن");
    expect(result.intent).toBe("compare");
    expect(result.reply).toContain("میانگین قیمت بازار");
  });

  it("classifies car Q&A prompts", () => {
    const result = buildMockReply("۲۰۷ بهتره یا کوییک برای ترافیک؟");
    expect(result.intent).toBe("qa");
    expect(result.reply).toContain("پژو ۲۰۷");
  });

  it("classifies off-topic prompts with the friendly guardrail reply", () => {
    const result = buildMockReply("طرز تهیه قورمه‌سبزی");
    expect(result.intent).toBe("off_topic");
    expect(result.reply).toContain("این مسیر به ماشین نمی‌رسه");
  });
});
