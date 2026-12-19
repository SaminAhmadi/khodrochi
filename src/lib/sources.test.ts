import { describe, expect, it } from "vitest";
import { carSourceSchema } from "./schemas/car.schema";
import { getPlatformSource, PLATFORM_SOURCES } from "./sources";

describe("PLATFORM_SOURCES", () => {
  it("matches carSourceSchema options in canonical display order", () => {
    expect(PLATFORM_SOURCES.map((source) => source.id)).toEqual(
      carSourceSchema.options,
    );
  });

  it("provides Persian labels and semantic token classes for all four platforms", () => {
    expect(PLATFORM_SOURCES.map((source) => source.label)).toEqual([
      "دیوار",
      "باما",
      "شیپور",
      "خودرو ۴۵",
    ]);

    for (const source of PLATFORM_SOURCES) {
      expect(source.dotClass).toBe(`bg-${source.id}`);
      expect(source.textClass).toBe(`text-${source.id}`);
    }
  });
});

describe("getPlatformSource", () => {
  it("returns the matching metadata object for each CarSource id", () => {
    for (const source of PLATFORM_SOURCES) {
      expect(getPlatformSource(source.id)).toBe(source);
    }
  });
});
