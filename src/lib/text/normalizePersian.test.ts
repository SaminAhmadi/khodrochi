import { describe, expect, it } from "vitest";
import {
  normalizePersian,
  toAsciiDigits,
  toPersianSearchKey,
} from "./normalizePersian";

describe("toAsciiDigits", () => {
  it.each([
    ["Persian digits", "۰۱۲۳۴۵۶۷۸۹", "0123456789"],
    ["Arabic-Indic digits", "٠١٢٣٤٥٦٧٨٩", "0123456789"],
    [
      "mixed digits inside text",
      "پژو ۲۰۶ مدل ١٣٩٩ قیمت 800",
      "پژو 206 مدل 1399 قیمت 800",
    ],
    ["leaves non-digits untouched", "تارا اتومات V4", "تارا اتومات V4"],
    ["handles empty string", "", ""],
  ])("converts %s", (_label, input, expected) => {
    expect(toAsciiDigits(input)).toBe(expected);
  });
});

describe("normalizePersian", () => {
  it.each([
    ["Arabic Yeh and Kaf", "كوييك اتوماتيك", "کوییک اتوماتیک"],
    [
      "Hamza carriers (ئ -> ی, ؤ -> و) and standalone hamza (ء)",
      "کوئیک سؤال قیمت پائین املاء",
      "کوییک سوال قیمت پایین املا",
    ],
    [
      "Alef Maksura and Heh variants (ة, ۀ, ە, ھ)",
      "دنا پلاس سادۀ نقره‌ایى سيارة ماھان کرماشانە",
      "دنا پلاس ساده نقره ایی سیاره ماهان کرماشانه",
    ],
    [
      "Alef variants (آ, أ, إ, ٱ)",
      "آریزو ۵ أپشن إکونومی ٱستاد",
      "اریزو 5 اپشن اکونومی استاد",
    ],
    [
      "Unicode NFKC presentation forms and fullwidth chars",
      "ﭘﮋﻭ Ｘ５５ ２０７",
      "پژو x55 207",
    ],
    ["strips diacritics and tatweel", "تـــــارا اُتوماتیکِ ۱۴۰۳", "تارا اتوماتیک 1403"],
    [
      "ZWNJ and space equivalence",
      "ایران‌خودرو بی‌رنگ ام‌وی‌ام",
      "ایران خودرو بی رنگ ام وی ام",
    ],
    [
      "strips ALM, bidi isolates/embeddings, soft hyphen, and collapses whitespace",
      "\uFEFF\u061C\u202B  تهران\u00A0\t\n  \u2066207\u2069\u202C اتو\u00ADمات\u200B  ",
      "تهران 207 اتومات",
    ],
    [
      "folds digits and Latin case",
      "MVM X55 PRO مدل ۱۴۰۲ — ٢٥٠٠٠ KM",
      "mvm x55 pro مدل 1402 — 25000 km",
    ],
    ["handles empty and whitespace-only strings", "  \u200C\t\n  ", ""],
  ])("normalizes %s", (_label, input, expected) => {
    expect(normalizePersian(input)).toBe(expected);
  });

  it("matches equivalent Persian brand/model spellings identically", () => {
    expect(normalizePersian("کوئیک")).toBe(normalizePersian("کوییک"));
    expect(normalizePersian("سؤال")).toBe(normalizePersian("سوال"));
    expect(normalizePersian("ایران‌خودرو")).toBe(normalizePersian("ايران خودرو"));
    expect(normalizePersian("آریزو ۵")).toBe(normalizePersian("اريزو 5"));
    expect(normalizePersian("بی‌رنگ")).toBe(normalizePersian("بي رنگ"));
    expect(normalizePersian("سمند LX")).toBe(normalizePersian("سمند lx"));
  });

  it("is idempotent across varied inputs", () => {
    const samples = [
      "پژو ۲۰۷ اتومات بی‌رنگ — زیر ۴ میلیارد",
      "كوئيك R مدل \u061C١٤٠١\u200F",
      "ﭘﮋﻭ Ｘ２２ Pro CVT",
      "",
    ];

    for (const sample of samples) {
      const once = normalizePersian(sample);
      expect(normalizePersian(once)).toBe(once);
    }
  });
});

describe("toPersianSearchKey", () => {
  it.each([
    ["بی‌رنگ", "بیرنگ"],
    ["بی رنگ", "بیرنگ"],
    ["ایران‌خودرو", "ایرانخودرو"],
    ["ایران خودرو", "ایرانخودرو"],
    ["دنا پلاس", "دناپلاس"],
    ["تیبا ۲", "تیبا۲"],
    ["آریزو ۵", "اريزو۵"],
    ["تیگو ۷", "تیگو۷"],
    ["X22 پرو", "x22پرو"],
    ["کوئیک اتومات", "کوییکاتومات"],
  ])("equates %s and %s without spaces or ZWNJ", (canonical, mobileInput) => {
    expect(toPersianSearchKey(canonical)).toBe(toPersianSearchKey(mobileInput));
  });
});
