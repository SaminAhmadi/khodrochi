import { describe, expect, it } from "vitest";
import { parsePrice } from "./parsePrice";

describe("parsePrice", () => {
  describe("numeric + unit forms across Persian, Arabic-Indic, and ASCII digits", () => {
    it.each([
      ["۸۰۰ میلیون", 800_000_000],
      ["٨٠٠ میلیون", 800_000_000],
      ["800 میلیون", 800_000_000],
      ["۸۰۰ میلیون تومان", 800_000_000],
      ["۸۵۰ ملیون تومن", 850_000_000],
      ["۹۸۰ م", 980_000_000],
      ["۹۸۰م", 980_000_000],
      ["800M", 800_000_000],
      ["800m", 800_000_000],
      ["800 million", 800_000_000],
      ["۱ میلیارد", 1_000_000_000],
      ["۱٫۰۲ میلیارد", 1_020_000_000],
      ["۱٫۲ میلیارد", 1_200_000_000],
      ["۱/۵ میلیارد", 1_500_000_000],
      ["۱،۲۵ میلیارد", 1_250_000_000],
      ["2.35 میلیارد تومان", 2_350_000_000],
      ["۱٫۵میلیارد", 1_500_000_000],
      ["۴ ملیارد تومن", 4_000_000_000],
      ["۱٫۰۲ ب", 1_020_000_000],
      ["1B", 1_000_000_000],
      ["1.5bn", 1_500_000_000],
      ["2.5 billion toman", 2_500_000_000],
      ["۵۰۰ هزار", 500_000],
      ["۵۰۰ هزار تومان", 500_000],
      ["500k", 500_000],
      ["42.5 thousand", 42_500],
    ])("parses %s -> %i", (input, expected) => {
      expect(parsePrice(input)).toBe(expected);
    });
  });

  describe("bare numbers, thousands separators, and Rial conversion", () => {
    it.each([
      ["950000000", 950_000_000],
      ["۹۵۰٬۰۰۰٬۰۰۰", 950_000_000],
      ["۹۵۰،۰۰۰،۰۰۰ تومان", 950_000_000],
      ["950,000,000 تومن", 950_000_000],
      ["950000000تومان", 950_000_000],
      ["1,200 میلیون", 1_200_000_000],
      ["۹٬۵۰۰٬۰۰۰٬۰۰۰ ریال", 950_000_000],
      ["۱۰ میلیارد ریال", 1_000_000_000],
      ["8000M rials", 800_000_000],
    ])("parses %s -> %i", (input, expected) => {
      expect(parsePrice(input)).toBe(expected);
    });
  });

  describe("spoken Persian number words and compound expressions", () => {
    it.each([
      ["نیم میلیارد", 500_000_000],
      ["یک میلیارد", 1_000_000_000],
      ["یه میلیارد", 1_000_000_000],
      ["یک و نیم میلیارد", 1_500_000_000],
      ["یه و نیم میلیارد", 1_500_000_000],
      ["دو و ربع میلیارد", 2_250_000_000],
      ["۱ و نیم میلیارد", 1_500_000_000],
      ["۲ و ربع میلیارد", 2_250_000_000],
      ["یک میلیارد و نیم", 1_500_000_000],
      ["یه میلیارد و نیم تومن", 1_500_000_000],
      ["۱ میلیارد و ربع", 1_250_000_000],
      ["پونصد میلیون", 500_000_000],
      ["هشتصد میلیون تومان", 800_000_000],
      ["دویست و پنجاه میلیون", 250_000_000],
      ["نهصد و نود و نه میلیون", 999_000_000],
      ["یکصد و دوازده میلیون", 112_000_000],
      ["یک میلیارد و دویست میلیون", 1_200_000_000],
      ["دو میلیارد و پونصد میلیون تومان", 2_500_000_000],
      ["۲ میلیارد و ۳۵۰ میلیون", 2_350_000_000],
      ["۲ میلیارد و ۳۵۰", 2_350_000_000],
      ["یک میلیارد و دویست", 1_200_000_000],
      ["پنجاه و پنج میلیون", 55_000_000],
      ["۵۰۰ میلیون و ۵۰۰ هزار", 500_500_000],
      ["شیش میلیارد", 6_000_000_000],
      ["پونزده میلیون", 15_000_000],
    ])("parses %s -> %i", (input, expected) => {
      expect(parsePrice(input)).toBe(expected);
    });
  });

  describe("invalid and non-price inputs", () => {
    it.each([
      ["empty string", ""],
      ["whitespace only", "   \u200C  "],
      ["currency only", "تومان"],
      ["unit without quantity", "میلیارد"],
      ["zero", "۰"],
      ["zero with unit", "۰ میلیون"],
      ["negative price", "-500 میلیون"],
      ["malformed decimal", "1.2.3 میلیارد"],
      ["malformed comma grouping", "1,2345 میلیون"],
      ["fractional digit with و نیم", "1.5 و نیم میلیارد"],
      ["car model text without price", "پژو ۲۰۷ اتومات"],
      ["bare Persian word without unit", "یک"],
      ["leading conjunction", "و یک میلیارد"],
      ["trailing conjunction", "یک و میلیارد"],
      ["non-decreasing Persian word tiers (tens + teens)", "بیست و دوازده میلیون"],
      ["repeated unit tier words", "پنج و پنج میلیون"],
      ["unknown word before unit", "حدود میلیارد"],
      ["non-decreasing compound units", "۵۰۰ میلیون و ۱ میلیارد"],
      ["duplicate compound units", "۱ میلیارد و ۲ میلیارد"],
      ["fractional primary unit with compound", "۱٫۵ میلیارد و ۲۰۰ میلیون"],
      ["missing conjunction between compound parts", "۱ میلیارد ۲۰۰ میلیون"],
      ["trailing sub-value >= 1000 without unit", "۱ میلیارد و ۱۲۰۰"],
      ["extra tokens after second unit", "۱ میلیارد و ۲۰۰ میلیون و ۵۰۰ هزار"],
      ["sub-Toman Rial amount", "۵ ریال"],
      ["overflow beyond MAX_SAFE_INTEGER", "999999999999 میلیارد"],
    ])("returns null for %s (%s)", (_label, input) => {
      expect(parsePrice(input)).toBeNull();
    });
  });
});
