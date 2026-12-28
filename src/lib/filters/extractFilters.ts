import { parsePrice } from "../price/parsePrice";
import {
  searchFiltersSchema,
  SHAMSI_YEAR_MAX,
  SHAMSI_YEAR_MIN,
  type BodyConditionFilter,
  type Gearbox,
  type SearchFilters,
} from "../schemas/car.schema";
import { normalizePersian } from "../text/normalizePersian";
import { CITY_ALIASES, tokenizeCarText } from "./carSynonyms";
import {
  CANONICAL_CITIES,
  MODEL_PATTERNS,
  PRICE_MAX_CUE_RE,
  PRICE_MIN_AFTER_RE,
  PRICE_MIN_CUE_RE,
  PRICE_RANGE_RE,
  PRICE_UNIT_SRC,
  PUNCTUATION_RE,
  TOKEN_TO_BRAND,
} from "./extractFilters.patterns";

function extractModelAndBrand(tokens: readonly string[]): {
  brand?: string;
  model?: string;
} {
  let model: string | undefined;

  for (let i = 0; i < tokens.length && model === undefined; i += 1) {
    for (const pattern of MODEL_PATTERNS) {
      if (i + pattern.tokens.length > tokens.length) continue;
      const matches = pattern.tokens.every(
        (expected, offset) => tokens[i + offset] === expected,
      );
      if (matches) {
        model = pattern.canonical;
        break;
      }
    }
  }

  let brand: string | undefined;
  for (const token of tokens) {
    const candidate = TOKEN_TO_BRAND[token];
    if (!candidate) continue;
    if (candidate === "پژو" && model?.startsWith("پژو")) continue;
    brand = candidate;
    break;
  }

  return { brand, model };
}

function extractCity(cleanedPrompt: string): string | undefined {
  for (const word of cleanedPrompt.split(/\s+/)) {
    if (!word) continue;
    if (word in CANONICAL_CITIES) return CANONICAL_CITIES[word];
    const mapped = CITY_ALIASES[word];
    if (mapped && mapped in CANONICAL_CITIES) return CANONICAL_CITIES[mapped];
  }
  return undefined;
}

function extractGearbox(cleaned: string): Gearbox | undefined {
  if (/(?:^|\s)غیر\s*اتومات(?:یک)?(?=$|\s)/.test(cleaned)) {
    return "manual";
  }
  if (
    /(?:^|\s)(?:اتومات(?:یک)?|cvt|automatic|auto)(?=$|\s)/i.test(cleaned)
  ) {
    return "automatic";
  }
  if (
    /(?:^|\s)(?:دنده\s*ای|دندهای|دنده\s+معمولی|گیربکس\s+دستی|دستی|manual)(?=$|\s)/i.test(
      cleaned,
    )
  ) {
    return "manual";
  }
  return undefined;
}

function extractBodyCondition(
  cleaned: string,
): BodyConditionFilter | undefined {
  if (
    /(?:^|\s)(?:بی\s*رنگ|بیرنگ|بدون\s+رنگ|فابریک)(?=$|\s)/.test(cleaned)
  ) {
    return "clean";
  }
  if (
    /(?:^|\s)(?:کم\s*رنگ|کمرنگ|(?:یک|یه|دو|1|2)\s+لکه\s+رنگ|لکه\s+رنگ|رنگ\s+جزئی)(?=$|\s)/.test(
      cleaned,
    )
  ) {
    return "minor_paint";
  }
  if (
    /(?:^|\s)(?:رنگ\s*دار|رنگدار|دور\s*رنگ|تمام\s*رنگ)(?=$|\s)/.test(cleaned)
  ) {
    return "any";
  }
  return undefined;
}

function extractPriceBounds(cleaned: string): {
  minPriceToman?: number;
  maxPriceToman?: number;
} {
  const rangeMatch = cleaned.match(PRICE_RANGE_RE);
  if (rangeMatch) {
    const [, firstQty, firstUnit, secondExpr] = rangeMatch;
    const inheritedUnit =
      firstUnit ?? secondExpr.match(new RegExp(PRICE_UNIT_SRC, "i"))?.[0] ?? "";
    const firstPrice = parsePrice(`${firstQty} ${inheritedUnit}`.trim());
    const secondPrice = parsePrice(secondExpr);
    if (firstPrice !== null && secondPrice !== null) {
      return {
        minPriceToman: Math.min(firstPrice, secondPrice),
        maxPriceToman: Math.max(firstPrice, secondPrice),
      };
    }
  }

  let minPriceToman: number | undefined;
  const minMatch =
    cleaned.match(PRICE_MIN_AFTER_RE) ?? cleaned.match(PRICE_MIN_CUE_RE);
  if (minMatch) {
    minPriceToman = parsePrice(minMatch[1]) ?? undefined;
  }

  let maxPriceToman: number | undefined;
  const maxMatch = cleaned.match(PRICE_MAX_CUE_RE);
  if (maxMatch) {
    maxPriceToman = parsePrice(maxMatch[1]) ?? undefined;
  }

  if (
    minPriceToman !== undefined &&
    maxPriceToman !== undefined &&
    minPriceToman > maxPriceToman
  ) {
    return { minPriceToman: maxPriceToman, maxPriceToman: minPriceToman };
  }

  return { minPriceToman, maxPriceToman };
}

function toShamsiYear(rawDigits: string): number | undefined {
  const num = Number(rawDigits);
  const fullYear = num >= 80 && num <= 99 ? 1300 + num : num;
  if (fullYear >= SHAMSI_YEAR_MIN && fullYear <= SHAMSI_YEAR_MAX) {
    return fullYear;
  }
  return undefined;
}

function extractYearBounds(cleaned: string): {
  minYear?: number;
  maxYear?: number;
} {
  const rangeMatch = cleaned.match(
    /(?:(?:مدل|سال)\s*(13\d{2}|14[01]\d|[89]\d)|(?:بین|از)\s*(13\d{2}|14[01]\d))\s*تا\s*(13\d{2}|14[01]\d|[89]\d)(?=$|\s)/,
  );
  if (rangeMatch) {
    const first = toShamsiYear(rangeMatch[1] ?? rangeMatch[2]);
    const second = toShamsiYear(rangeMatch[3]);
    if (first !== undefined && second !== undefined) {
      return {
        minYear: Math.min(first, second),
        maxYear: Math.max(first, second),
      };
    }
  }

  const floorMatch =
    cleaned.match(
      /(?:(?:از\s*)?(?:مدل|سال)\s*(13\d{2}|14[01]\d|[89]\d)|(13\d{2}|14[01]\d))\s*به\s*بالا(?=$|\s)/,
    ) ??
    cleaned.match(
      /(?:از\s*(?:مدل|سال)|(?:مدل|سال)\s*بالای|بالای\s*(?:مدل|سال))\s*(13\d{2}|14[01]\d|[89]\d)(?=$|\s)/,
    );
  if (floorMatch) {
    return { minYear: toShamsiYear(floorMatch[1] ?? floorMatch[2]) };
  }

  const ceilingMatch =
    cleaned.match(
      /(?:تا\s*(?:مدل|سال)|(?:مدل|سال)\s*زیر|زیر\s*(?:مدل|سال))\s*(13\d{2}|14[01]\d|[89]\d)(?=$|\s)/,
    ) ??
    cleaned.match(
      /(?:(?:مدل|سال)\s*(13\d{2}|14[01]\d|[89]\d)|(13\d{2}|14[01]\d))\s*به\s*پایین(?=$|\s)/,
    );
  if (ceilingMatch) {
    return { maxYear: toShamsiYear(ceilingMatch[1] ?? ceilingMatch[2]) };
  }

  const exactMatch = cleaned.match(
    /(?:مدل|سال)\s*(13\d{2}|14[01]\d|[89]\d)(?=$|\s)/,
  );
  if (exactMatch) {
    const exact = toShamsiYear(exactMatch[1]);
    return { minYear: exact, maxYear: exact };
  }

  return {};
}

function extractMaxMileageKm(cleaned: string): number | undefined {
  if (
    /(?:^|\s)(?:صفر\s*کیلومتر|ماشین\s+صفر|خودروی?\s+صفر|صفر\s+خشک)(?=$|\s)/.test(
      cleaned,
    )
  ) {
    return 0;
  }

  const explicitKm =
    cleaned.match(
      /(?:کارکرد\s+)?(?:زیر|تا(?:\s+سقف)?|حداکثر|کمتر\s+از)\s+(\d{1,3}(?:[,٬]\d{3})+|\d+(?:[.٫/]\d+)?)\s*(هزار)?\s*(?:کیلومتر|km|تا\s+کار(?:کرد)?)(?=$|\s)/i,
    ) ??
    cleaned.match(
      /کارکرد\s+(?:زیر\s+|تا\s+|حداکثر\s+|کمتر\s+از\s+)?(\d{1,3}(?:[,٬]\d{3})+|\d+(?:[.٫/]\d+)?)\s*(هزار)?(?:\s*(?:کیلومتر|km|تا))?(?=$|\s)/i,
    );
  if (explicitKm) {
    const rawNum = explicitKm[1];
    const hasThousandsGroup = /[,٬]\d{3}/.test(rawNum);
    const parsed = Number(
      hasThousandsGroup
        ? rawNum.replace(/[,٬]/g, "")
        : rawNum.replace(/[٫/]/g, "."),
    );
    if (Number.isFinite(parsed) && parsed >= 0) {
      const multiplier =
        explicitKm[2] || (!hasThousandsGroup && parsed < 1000) ? 1_000 : 1;
      return Math.round(parsed * multiplier);
    }
  }

  if (/(?:^|\s)(?:کم\s*کارکرد|کمکارکرد|کم\s+کار)(?=$|\s)/.test(cleaned)) {
    return 50_000;
  }

  return undefined;
}

/**
 * Deterministic rule-based Persian filter extractor for M2 chat wiring before
 * M3 OpenRouter structured output lands (may remain as an offline fallback).
 */
export function extractFilters(prompt: string): SearchFilters {
  const cleaned = normalizePersian(
    normalizePersian(prompt).replace(PUNCTUATION_RE, " "),
  );
  if (!cleaned) {
    return searchFiltersSchema.parse({});
  }

  const tokens = tokenizeCarText(cleaned);
  const { brand, model } = extractModelAndBrand(tokens);
  const city = extractCity(cleaned);
  const gearbox = extractGearbox(cleaned);
  const bodyCondition = extractBodyCondition(cleaned);
  const { minPriceToman, maxPriceToman } = extractPriceBounds(cleaned);
  const { minYear, maxYear } = extractYearBounds(cleaned);
  const maxMileageKm = extractMaxMileageKm(cleaned);

  return searchFiltersSchema.parse({
    brand,
    model,
    city,
    gearbox,
    bodyCondition,
    minPriceToman,
    maxPriceToman,
    minYear,
    maxYear,
    maxMileageKm,
  });
}
