import { describe, expect, it } from "vitest";
import { formatMileage } from "./mileage";

describe("formatMileage", () => {
  describe("zero and sub-kilometer rounding", () => {
    it("formats 0 in default and compact modes", () => {
      expect(formatMileage(0)).toBe("صفر کیلومتر");
      expect(formatMileage(-0)).toBe("صفر کیلومتر");
      expect(formatMileage(0, { compact: false })).toBe("صفر کیلومتر");
      expect(formatMileage(0, { compact: true })).toBe("صفر");
    });

    it("rounds sub-0.5 values down to صفر", () => {
      expect(formatMileage(0.4)).toBe("صفر کیلومتر");
      expect(formatMileage(0.4, { compact: true })).toBe("صفر");
      expect(formatMileage(0.49)).toBe("صفر کیلومتر");
    });

    it("rounds 0.5 up to ۱ کیلومتر", () => {
      expect(formatMileage(0.5)).toBe("۱ کیلومتر");
      expect(formatMileage(0.5, { compact: true })).toBe("۱ کیلومتر");
    });
  });

  describe("sub-thousand kilometers (1..999)", () => {
    it.each([
      [1, "۱ کیلومتر"],
      [7, "۷ کیلومتر"],
      [85, "۸۵ کیلومتر"],
      [450, "۴۵۰ کیلومتر"],
      [999, "۹۹۹ کیلومتر"],
      [999.4, "۹۹۹ کیلومتر"],
    ])("formats %d -> %s in both normal and compact modes", (km, expected) => {
      expect(formatMileage(km)).toBe(expected);
      expect(formatMileage(km, { compact: true })).toBe(expected);
    });

    it("promotes 999.5+ to ۱ هزار کیلومتر after rounding", () => {
      expect(formatMileage(999.5)).toBe("۱ هزار کیلومتر");
      expect(formatMileage(999.6)).toBe("۱ هزار کیلومتر");
      expect(formatMileage(999.6, { compact: true })).toBe("۱ هزار");
    });
  });

  describe("thousands of kilometers (>= 1,000)", () => {
    it.each([
      [1_000, "۱ هزار کیلومتر", "۱ هزار"],
      [1_040, "۱ هزار کیلومتر", "۱ هزار"],
      [1_050, "۱٫۱ هزار کیلومتر", "۱٫۱ هزار"],
      [2_550, "۲٫۶ هزار کیلومتر", "۲٫۶ هزار"],
      [12_949, "۱۲٫۹ هزار کیلومتر", "۱۲٫۹ هزار"],
      [12_950, "۱۳ هزار کیلومتر", "۱۳ هزار"],
      [12_960, "۱۳ هزار کیلومتر", "۱۳ هزار"],
      [42_000, "۴۲ هزار کیلومتر", "۴۲ هزار"],
      [42_500, "۴۲٫۵ هزار کیلومتر", "۴۲٫۵ هزار"],
      [185_000, "۱۸۵ هزار کیلومتر", "۱۸۵ هزار"],
      [320_750, "۳۲۰٫۸ هزار کیلومتر", "۳۲۰٫۸ هزار"],
    ])(
      "formats %d -> %s (compact: %s)",
      (km, expectedFull, expectedCompact) => {
        expect(formatMileage(km)).toBe(expectedFull);
        expect(formatMileage(km, {})).toBe(expectedFull);
        expect(formatMileage(km, { compact: false })).toBe(expectedFull);
        expect(formatMileage(km, { compact: true })).toBe(expectedCompact);
      },
    );

    it("uses the Persian decimal separator (\\u066B) and never emits ASCII digits or dots", () => {
      const formatted = formatMileage(42_500);
      expect(formatted).toContain("\u066B");
      expect(formatted).not.toMatch(/[0-9.]/);
    });
  });

  describe("invalid inputs", () => {
    it.each([
      [-1],
      [-0.1],
      [-42_000],
      [Number.NaN],
      [Number.POSITIVE_INFINITY],
      [Number.NEGATIVE_INFINITY],
    ])("returns نامشخص for %s", (invalid) => {
      expect(formatMileage(invalid)).toBe("نامشخص");
      expect(formatMileage(invalid, { compact: true })).toBe("نامشخص");
    });
  });
});
