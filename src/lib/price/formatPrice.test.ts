import { describe, expect, it } from "vitest";
import { formatPrice, type FormatPriceOptions } from "./formatPrice";
import { parsePrice } from "./parsePrice";

describe("formatPrice", () => {
  describe("billion band (>= 999,950,000)", () => {
    it.each([
      [1_000_000_000, "۱ میلیارد"],
      [1_500_000_000, "۱٫۵ میلیارد"],
      [1_020_000_000, "۱٫۰۲ میلیارد"],
      [1_005_000_000, "۱٫۰۱ میلیارد"],
      [1_099_000_000, "۱٫۱ میلیارد"],
      [1_995_000_000, "۲ میلیارد"],
      [2_350_000_000, "۲٫۳۵ میلیارد"],
      [12_500_000_000, "۱۲٫۵ میلیارد"],
    ])("formats %d -> %s", (value, expected) => {
      expect(formatPrice(value)).toBe(expected);
    });
  });

  describe("million band (999,950 .. 999,949,999)", () => {
    it.each([
      [1_000_000, "۱ میلیون"],
      [12_500_000, "۱۲٫۵ میلیون"],
      [12_550_000, "۱۲٫۶ میلیون"],
      [12_960_000, "۱۳ میلیون"],
      [940_000_000, "۹۴۰ میلیون"],
    ])("formats %d -> %s", (value, expected) => {
      expect(formatPrice(value)).toBe(expected);
    });
  });

  describe("thousand band (1,000 .. 999,949)", () => {
    it.each([
      [1_000, "۱ هزار"],
      [42_500, "۴۲٫۵ هزار"],
      [42_550, "۴۲٫۶ هزار"],
      [42_960, "۴۳ هزار"],
      [500_000, "۵۰۰ هزار"],
    ])("formats %d -> %s", (value, expected) => {
      expect(formatPrice(value)).toBe(expected);
    });
  });

  describe("zero, sub-1 rounding, and sub-1000 exact Tomans", () => {
    it.each([
      [0, "۰ تومان"],
      [-0, "۰ تومان"],
      [0.4, "۰ تومان"],
      [0.5, "۱ تومان"],
      [1, "۱ تومان"],
      [500, "۵۰۰ تومان"],
      [999, "۹۹۹ تومان"],
      [999.4, "۹۹۹ تومان"],
    ])("formats %d -> %s regardless of options", (value, expected) => {
      expect(formatPrice(value)).toBe(expected);
      expect(formatPrice(value, { compact: true })).toBe(expected);
      expect(formatPrice(value, { withCurrency: true })).toBe(expected);
      expect(formatPrice(value, { compact: true, withCurrency: true })).toBe(
        expected,
      );
    });
  });

  describe("boundary rounding promotions", () => {
    it("promotes values rounding to 1000.0M into ۱ میلیارد", () => {
      expect(formatPrice(999_949_999)).toBe("۹۹۹٫۹ میلیون");
      expect(formatPrice(999_949_999.5)).toBe("۱ میلیارد");
      expect(formatPrice(999_950_000)).toBe("۱ میلیارد");
      expect(formatPrice(999_950_000, { compact: true })).toBe("۱ ب");
    });

    it("promotes values rounding to 1000.0K into ۱ میلیون", () => {
      expect(formatPrice(999_949)).toBe("۹۹۹٫۹ هزار");
      expect(formatPrice(999_949.5)).toBe("۱ میلیون");
      expect(formatPrice(999_950)).toBe("۱ میلیون");
      expect(formatPrice(999_950, { compact: true })).toBe("۱ م");
    });

    it("promotes sub-1000 values rounding to 1000 into ۱ هزار", () => {
      expect(formatPrice(999.5)).toBe("۱ هزار");
      expect(formatPrice(999.5, { withCurrency: true })).toBe("۱ هزار تومان");
    });
  });

  describe("compact and withCurrency options", () => {
    it("uses shorthand units for millions and billions while keeping هزار", () => {
      expect(formatPrice(1_020_000_000, { compact: true })).toBe("۱٫۰۲ ب");
      expect(formatPrice(940_000_000, { compact: true })).toBe("۹۴۰ م");
      expect(formatPrice(42_500, { compact: true })).toBe("۴۲٫۵ هزار");
    });

    it("appends تومان when withCurrency is true across magnitude bands", () => {
      expect(formatPrice(1_020_000_000, { withCurrency: true })).toBe(
        "۱٫۰۲ میلیارد تومان",
      );
      expect(formatPrice(940_000_000, { withCurrency: true })).toBe(
        "۹۴۰ میلیون تومان",
      );
      expect(formatPrice(500_000, { withCurrency: true })).toBe(
        "۵۰۰ هزار تومان",
      );
    });

    it("supports compact and withCurrency together and explicit false flags", () => {
      expect(
        formatPrice(1_020_000_000, { compact: true, withCurrency: true }),
      ).toBe("۱٫۰۲ ب تومان");
      expect(
        formatPrice(940_000_000, { compact: true, withCurrency: true }),
      ).toBe("۹۴۰ م تومان");
      expect(
        formatPrice(940_000_000, { compact: false, withCurrency: false }),
      ).toBe("۹۴۰ میلیون");
    });

    it("uses U+066B Persian decimal separator and never emits ASCII dot", () => {
      const formatted = formatPrice(1_020_000_000);
      expect(formatted).toContain("\u066B");
      expect(formatted).not.toContain(".");
    });
  });

  describe("invalid, negative, and non-finite inputs", () => {
    it.each([
      ["negative integer", -1],
      ["negative fraction", -0.01],
      ["large negative", -500_000_000],
      ["NaN", Number.NaN],
      ["positive Infinity", Number.POSITIVE_INFINITY],
      ["negative Infinity", Number.NEGATIVE_INFINITY],
    ])("returns نامشخص for %s", (_label, value) => {
      expect(formatPrice(value)).toBe("نامشخص");
      expect(formatPrice(value, { compact: true, withCurrency: true })).toBe(
        "نامشخص",
      );
    });
  });

  describe("round-trip compatibility with parsePrice", () => {
    const roundTripValues = [
      1,
      500,
      999,
      1_000,
      42_500,
      500_000,
      1_000_000,
      12_500_000,
      940_000_000,
      1_000_000_000,
      1_020_000_000,
      1_500_000_000,
      3_750_000_000,
    ];

    const optionVariants: readonly [string, FormatPriceOptions | undefined][] =
      [
        ["default", undefined],
        ["compact", { compact: true }],
        ["withCurrency", { withCurrency: true }],
        ["compact + withCurrency", { compact: true, withCurrency: true }],
      ];

    for (const [modeLabel, opts] of optionVariants) {
      it(`round-trips exact prices in ${modeLabel} mode`, () => {
        for (const value of roundTripValues) {
          expect(parsePrice(formatPrice(value, opts))).toBe(value);
        }
      });
    }
  });
});
