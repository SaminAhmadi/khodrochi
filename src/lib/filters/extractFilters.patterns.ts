/**
 * Static lookup tables and regex fragments for the M2 rule-based Persian
 * filter extractor (`extractFilters.ts`), separated to keep modules < 250 lines.
 */

export const PUNCTUATION_RE = /[؟?،!؛:()«»"'[\]{}]|(?<!\d)[.,]|[.,](?!\d)/g;

/**
 * Ordered canonical model token patterns (longest sequence at each token index wins)
 * covering all 19 Decision-0015 models plus base-model shorthands.
 */
export const MODEL_PATTERNS: readonly {
  readonly tokens: readonly string[];
  readonly canonical: string;
}[] = [
  { tokens: ["پژو", "206", "تیپ", "2"], canonical: "پژو ۲۰۶ تیپ ۲" },
  { tokens: ["206", "تیپ", "2"], canonical: "پژو ۲۰۶ تیپ ۲" },
  { tokens: ["پژو", "206"], canonical: "پژو ۲۰۶" },
  { tokens: ["206"], canonical: "پژو ۲۰۶" },
  { tokens: ["پژو", "207"], canonical: "پژو ۲۰۷" },
  { tokens: ["207"], canonical: "پژو ۲۰۷" },
  { tokens: ["پژو", "پارس"], canonical: "پژو پارس" },
  { tokens: ["پارس"], canonical: "پژو پارس" },
  { tokens: ["پراید", "131"], canonical: "پراید ۱۳۱" },
  { tokens: ["پراید"], canonical: "پراید" },
  { tokens: ["تیبا", "2"], canonical: "تیبا ۲" },
  { tokens: ["تیبا"], canonical: "تیبا" },
  { tokens: ["سمند", "lx"], canonical: "سمند LX" },
  { tokens: ["سمند"], canonical: "سمند" },
  { tokens: ["رانا", "پلاس"], canonical: "رانا پلاس" },
  { tokens: ["رانا"], canonical: "رانا" },
  { tokens: ["سورن", "پلاس"], canonical: "سورن پلاس" },
  { tokens: ["سورن"], canonical: "سورن" },
  { tokens: ["دنا", "پلاس"], canonical: "دنا پلاس" },
  { tokens: ["دنا"], canonical: "دنا" },
  { tokens: ["x22", "پرو"], canonical: "X22 پرو" },
  { tokens: ["x22"], canonical: "X22" },
  { tokens: ["x55", "پرو"], canonical: "X55 پرو" },
  { tokens: ["x55"], canonical: "X55" },
  { tokens: ["اریزو", "5"], canonical: "آریزو ۵" },
  { tokens: ["اریزو"], canonical: "آریزو" },
  { tokens: ["تیگو", "7"], canonical: "تیگو ۷" },
  { tokens: ["تیگو"], canonical: "تیگو" },
  { tokens: ["کوییک"], canonical: "کوییک" },
  { tokens: ["شاهین"], canonical: "شاهین" },
  { tokens: ["تارا"], canonical: "تارا" },
  { tokens: ["s7"], canonical: "S7" },
  { tokens: ["النترا"], canonical: "النترا" },
  { tokens: ["سراتو"], canonical: "سراتو" },
];

export const TOKEN_TO_BRAND: Readonly<Record<string, string>> = {
  ایرانخودرو: "ایران‌خودرو",
  سایپا: "سایپا",
  امویام: "ام‌وی‌ام",
  فونیکس: "فونیکس",
  هایما: "هایما",
  هیوندای: "هیوندای",
  کیا: "کیا",
  پژو: "پژو",
};

export const CANONICAL_CITIES: Readonly<Record<string, string>> = {
  تهران: "تهران",
  کرج: "کرج",
  مشهد: "مشهد",
  اصفهان: "اصفهان",
  شیراز: "شیراز",
  تبریز: "تبریز",
  قم: "قم",
  اهواز: "اهواز",
};

const NUMBER_WORD_ATOM =
  "(?:یک|یه|دو|سه|چهار|پنج|شش|شیش|هفت|هشت|نه|ده|یازده|دوازده|پانزده|پونزده|بیست|سی|چهل|پنجاه|شصت|هفتاد|هشتاد|نود|صد|دویست|سیصد|چهارصد|پانصد|پونصد|ششصد|شیشصد|هفتصد|هشتصد|نهصد|نیم|ربع)";
const QUANTITY_SRC = `(?:\\d+(?:[.,٫/]\\d+)?(?:\\s+و\\s+(?:نیم|ربع))?|${NUMBER_WORD_ATOM}(?:\\s+و\\s+${NUMBER_WORD_ATOM})*)`;

export const PRICE_UNIT_SRC =
  "(?:میلیارد|ملیارد|بیلیون|میلیون|ملیون|billion|bn|b|million|m)";
const CURRENCY_SRC = "(?:\\s*(?:تومان|تومن|ریال))?";
const SINGLE_PRICE_SRC = `(${QUANTITY_SRC}\\s*${PRICE_UNIT_SRC}(?:\\s+و\\s+${QUANTITY_SRC}\\s*${PRICE_UNIT_SRC})?${CURRENCY_SRC})`;

export const PRICE_RANGE_RE = new RegExp(
  `(?:بین|از)\\s+(${QUANTITY_SRC})(?:\\s*(${PRICE_UNIT_SRC})${CURRENCY_SRC})?\\s+تا\\s+${SINGLE_PRICE_SRC}(?=$|\\s)`,
  "i",
);
export const PRICE_MIN_AFTER_RE = new RegExp(
  `از\\s+${SINGLE_PRICE_SRC}\\s+به\\s+بالا(?=$|\\s)`,
  "i",
);
export const PRICE_MIN_CUE_RE = new RegExp(
  `(?:بالای|حداقل|بیشتر\\s+از|کف(?:\\s+قیمت)?)\\s+${SINGLE_PRICE_SRC}(?=$|\\s)`,
  "i",
);
export const PRICE_MAX_CUE_RE = new RegExp(
  `(?:زیر|تا(?:\\s+سقف)?|حداکثر|کمتر\\s+از|بودجه(?:\\s+حدود)?|با(?:\\s+بودجه)?)\\s+${SINGLE_PRICE_SRC}(?=$|\\s)`,
  "i",
);
