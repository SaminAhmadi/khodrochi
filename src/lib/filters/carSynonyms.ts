import { toPersianDigits } from "../format/persian";
import type { Gearbox } from "../schemas/car.schema";
import { normalizePersian, toPersianSearchKey } from "../text/normalizePersian";

const PERSIAN_TO_ASCII_BOUNDARY_RE = /([\u0600-\u06FF])([a-z0-9])/g;
const ASCII_TO_PERSIAN_BOUNDARY_RE = /([a-z0-9])([\u0600-\u06FF])/g;
const ATTACHED_PLUS_WORD_RE = /([^\s])پلاس(?=$|\s)/g;
const MODEL_TOKEN_SEPARATOR_RE = /[\s/-]+/;
const PURE_DIGITS_RE = /^\d+$/;
const ASCII_BADGE_RE = /^[a-z]+\d*$/;

const PHRASE_REWRITES: readonly (readonly [RegExp, string])[] = [
  // Multi-word Persian brand/trim spellings unified into single canonical tokens.
  [/(?:^|\s)ام\s+وی\s+ام(?=$|\s)/g, " امویام"],
  [/(?:^|\s)ایران\s+خودرو(?=$|\s)/g, " ایرانخودرو"],
  [/(?:^|\s)مدیران\s+خودرو(?=$|\s)/g, " امویام"],
  [/(?:^|\s)ال\s+ایکس(?=$|\s)/g, " lx"],
  [/(?:^|\s)دنده\s+ای(?=$|\s)/g, " دنده"],
  // Persian keyboard transcriptions of Latin+digit badges (e.g. "ایکس ۲۲" -> "x22", "اس ۷" -> "s7").
  [/(?:^|\s)ایکس\s*(\d+)/g, " x$1"],
  [/(?:^|\s)اس\s*(\d+)/g, " s$1"],
  // Official IKCO "207i" / "206i" badge shorthand -> numeric model token.
  [/(?:^|\s)(206|207)i(?=$|\s)/g, " $1"],
];

const BRAND_KEY_MVM = toPersianSearchKey("ام‌وی‌ام");
const BRAND_KEY_IKCO = toPersianSearchKey("ایران‌خودرو");
const BRAND_KEY_SAIPA = toPersianSearchKey("سایپا");
const BRAND_KEY_FOWNIX = toPersianSearchKey("فونیکس");
const BRAND_KEY_HAIMA = toPersianSearchKey("هایما");
const BRAND_KEY_HYUNDAI = toPersianSearchKey("هیوندای");
const BRAND_KEY_KIA = toPersianSearchKey("کیا");
const BRAND_KEY_PEUGEOT = toPersianSearchKey("پژو");

export const BRAND_ALIASES: Readonly<Record<string, string>> = {
  mvm: BRAND_KEY_MVM,
  modirankhodro: BRAND_KEY_MVM,
  [toPersianSearchKey("مدیران خودرو")]: BRAND_KEY_MVM,
  ikco: BRAND_KEY_IKCO,
  irankhodro: BRAND_KEY_IKCO,
  saipa: BRAND_KEY_SAIPA,
  fownix: BRAND_KEY_FOWNIX,
  chery: BRAND_KEY_FOWNIX,
  [toPersianSearchKey("چری")]: BRAND_KEY_FOWNIX,
  haima: BRAND_KEY_HAIMA,
  hyundai: BRAND_KEY_HYUNDAI,
  kia: BRAND_KEY_KIA,
  peugeot: BRAND_KEY_PEUGEOT,
};

const CANONICAL_BRAND_DISPLAY: Readonly<Record<string, string>> = {
  [BRAND_KEY_MVM]: "ام‌وی‌ام",
  [BRAND_KEY_IKCO]: "ایران‌خودرو",
  [BRAND_KEY_SAIPA]: "سایپا",
  [BRAND_KEY_FOWNIX]: "فونیکس",
  [BRAND_KEY_HAIMA]: "هایما",
  [BRAND_KEY_HYUNDAI]: "هیوندای",
  [BRAND_KEY_KIA]: "کیا",
  [BRAND_KEY_PEUGEOT]: "پژو",
};

const CITY_DISPLAY_ENTRIES = [
  [["تهران", "tehran"], "تهران"],
  [["کرج", "karaj"], "کرج"],
  [["مشهد", "mashhad", "mashad"], "مشهد"],
  [["اصفهان", "isfahan", "esfahan"], "اصفهان"],
  [["شیراز", "shiraz"], "شیراز"],
  [["تبریز", "tabriz"], "تبریز"],
  [["قم", "qom", "ghom"], "قم"],
  [["اهواز", "ahvaz", "ahwaz"], "اهواز"],
] as const;

const CITY_ALIAS_ACC: Record<string, string> = {};
const CANONICAL_CITY_DISPLAY_ACC: Record<string, string> = {};

for (const [variants, persianLabel] of CITY_DISPLAY_ENTRIES) {
  const canonicalKey = toPersianSearchKey(persianLabel);
  CANONICAL_CITY_DISPLAY_ACC[canonicalKey] = persianLabel;
  for (const variant of variants) {
    const variantKey = toPersianSearchKey(variant);
    if (variantKey !== canonicalKey) {
      CITY_ALIAS_ACC[variantKey] = canonicalKey;
    }
  }
}

export const CITY_ALIASES: Readonly<Record<string, string>> = CITY_ALIAS_ACC;
const CANONICAL_CITY_DISPLAY: Readonly<Record<string, string>> =
  CANONICAL_CITY_DISPLAY_ACC;

const CANONICAL_AUTO_TOKEN = "اتوماتیک";
const CANONICAL_MANUAL_TOKEN = "دنده";

/**
 * Single-token synonym table bridging English LLM outputs, Persian-keyboard
 * transcriptions, and colloquial Iranian car terms into canonical tokens.
 */
const TOKEN_ALIASES: Readonly<Record<string, string>> = {
  ...BRAND_ALIASES,
  pride: "پراید",
  tiba: "تیبا",
  quick: "کوییک",
  shahin: "شاهین",
  samand: "سمند",
  pars: "پارس",
  rana: "رانا",
  runna: "رانا",
  soren: "سورن",
  dena: "دنا",
  tara: "تارا",
  arrizo: "اریزو",
  tiggo: "تیگو",
  elantra: "النترا",
  cerato: "سراتو",
  pro: "پرو",
  plus: "پلاس",
  type: "تیپ",
  tip: "تیپ",
  turbo: "توربو",
  panorama: "پانوراما",
  پاناروما: "پانوراما",
  اتومات: CANONICAL_AUTO_TOKEN,
  auto: CANONICAL_AUTO_TOKEN,
  automatic: CANONICAL_AUTO_TOKEN,
  cvt: CANONICAL_AUTO_TOKEN,
  at: CANONICAL_AUTO_TOKEN,
  دندهای: CANONICAL_MANUAL_TOKEN,
  manual: CANONICAL_MANUAL_TOKEN,
  mt: CANONICAL_MANUAL_TOKEN,
};

/**
 * Proper Persian UI display forms (restoring `آ` madda and ZWNJ) for canonical tokens.
 */
const DISPLAY_TOKEN_MAP: Readonly<Record<string, string>> = {
  ...CANONICAL_BRAND_DISPLAY,
  اریزو: "آریزو",
  اپشنال: "آپشنال",
  [CANONICAL_MANUAL_TOKEN]: "دنده‌ای",
};

export function resolveBrandKey(rawBrand: string): string | null {
  const key = toPersianSearchKey(rawBrand);
  if (!key) return null;
  return BRAND_ALIASES[key] ?? key;
}

export function resolveCityKey(rawCity: string): string | null {
  const key = toPersianSearchKey(rawCity);
  if (!key) return null;
  return CITY_ALIASES[key] ?? key;
}

export function gearboxToCanonicalToken(gearbox: Gearbox): string {
  return gearbox === "automatic" ? CANONICAL_AUTO_TOKEN : CANONICAL_MANUAL_TOKEN;
}

/**
 * Tokenizes Persian/English car brand, model, or trim text into canonical
 * comparison tokens (handling `+` -> `پلاس`, `207i` -> `207`, `ایکس ۲۲` -> `x22`,
 * `اس ۷` -> `s7`, `اتومات` -> `اتوماتیک`, `دنده‌ای` -> `دنده`, and English names).
 */
export function tokenizeCarText(raw: string): string[] {
  let expanded = normalizePersian(raw.replace(/\+/g, " پلاس "));

  for (const [pattern, replacement] of PHRASE_REWRITES) {
    expanded = expanded.replace(pattern, replacement);
  }

  expanded = expanded
    .replace(PERSIAN_TO_ASCII_BOUNDARY_RE, "$1 $2")
    .replace(ASCII_TO_PERSIAN_BOUNDARY_RE, "$1 $2")
    .replace(ATTACHED_PLUS_WORD_RE, "$1 پلاس");

  return expanded
    .split(MODEL_TOKEN_SEPARATOR_RE)
    .filter(Boolean)
    .map((token) => TOKEN_ALIASES[token] ?? token);
}

/**
 * Renders a brand filter in clean Persian UI copy (`"MVM"` -> `"ام‌وی‌ام"`, `"IKCO"` -> `"ایران‌خودرو"`).
 */
export function formatBrandDisplayLabel(rawBrand: string): string {
  const key = resolveBrandKey(rawBrand);
  if (key && key in CANONICAL_BRAND_DISPLAY) {
    return CANONICAL_BRAND_DISPLAY[key];
  }
  return toPersianDigits(rawBrand.trim());
}

/**
 * Renders a city filter in clean Persian UI copy (`"Tehran"` -> `"تهران"`, `"Esfahan"` -> `"اصفهان"`).
 */
export function formatCityDisplayLabel(rawCity: string): string {
  const key = resolveCityKey(rawCity);
  if (key && key in CANONICAL_CITY_DISPLAY) {
    return CANONICAL_CITY_DISPLAY[key];
  }
  return toPersianDigits(rawCity.trim());
}

/**
 * Renders a model/trim filter in Persian-only UI copy (`"Tara automatic"` -> `"تارا اتوماتیک"`,
 * `"Arrizo 5"` -> `"آریزو ۵"`, `"MVM X22 Pro"` -> `"ام‌وی‌ام X22 پرو"`, `"سمند lx"` -> `"سمند LX"`).
 */
export function formatModelDisplayLabel(rawModel: string): string {
  const tokens = tokenizeCarText(rawModel);
  if (tokens.length === 0) {
    return toPersianDigits(rawModel.trim());
  }

  return tokens
    .map((token) => {
      if (token in DISPLAY_TOKEN_MAP) {
        return DISPLAY_TOKEN_MAP[token];
      }
      if (PURE_DIGITS_RE.test(token)) {
        return toPersianDigits(token);
      }
      if (ASCII_BADGE_RE.test(token)) {
        return token.toUpperCase();
      }
      return token;
    })
    .join(" ");
}
