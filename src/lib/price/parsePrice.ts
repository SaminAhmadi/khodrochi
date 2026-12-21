import { normalizePersian } from "../text/normalizePersian";
import {
  parsePersianNumberWords,
  PERSIAN_FRACTIONS,
} from "./persianNumberWords";

const UNIT_MULTIPLIERS: Readonly<Record<string, number>> = {
  میلیارد: 1_000_000_000,
  ملیارد: 1_000_000_000,
  بیلیون: 1_000_000_000,
  ب: 1_000_000_000,
  b: 1_000_000_000,
  bn: 1_000_000_000,
  billion: 1_000_000_000,
  میلیون: 1_000_000,
  ملیون: 1_000_000,
  م: 1_000_000,
  m: 1_000_000,
  million: 1_000_000,
  هزار: 1_000,
  k: 1_000,
  thousand: 1_000,
};

const UNIT_KEYS_PATTERN = Object.keys(UNIT_MULTIPLIERS)
  .sort((a, b) => b.length - a.length)
  .join("|");

const ATTACHED_UNIT_RE = new RegExp(
  `(\\d)(${UNIT_KEYS_PATTERN})(?=$|\\s)`,
  "g",
);

const CURRENCY_SUFFIX_RE =
  /(?:(?<=\d)|\s+)(تومان|تومن|tomans?|ریال|rials?)$/;

const THOUSANDS_ASCII_RE = /^\d{1,3}(?:,\d{3})+$/;
const THOUSANDS_PERSIAN_RE = /^\d{1,3}(?:[٬،]\d{3})+$/;
const DECIMAL_DOT_OR_SLASH_RE = /^\d+(?:[.٫/]\d+)?$/;
const DECIMAL_COMMA_RE = /^\d+[,،]\d{1,2}$/;
const NUMERIC_PLUS_FRACTION_RE = /^([\d.,٬،٫/]+)\s+و\s+(نیم|ربع)$/;

type CurrencyExtraction = {
  body: string;
  currencyFactor: number;
};

function stripCurrency(normalized: string): CurrencyExtraction {
  const match = normalized.match(CURRENCY_SUFFIX_RE);
  if (!match) {
    return { body: normalized, currencyFactor: 1 };
  }

  const currencyWord = match[1];
  const isRial = currencyWord === "ریال" || currencyWord.startsWith("rial");
  const body = normalized.slice(0, match.index).trim();
  return { body, currencyFactor: isRial ? 0.1 : 1 };
}

function parseNumericToken(raw: string): number | null {
  let canonical: string | null = null;

  if (THOUSANDS_ASCII_RE.test(raw)) {
    canonical = raw.replace(/,/g, "");
  } else if (THOUSANDS_PERSIAN_RE.test(raw)) {
    canonical = raw.replace(/[٬،]/g, "");
  } else if (DECIMAL_DOT_OR_SLASH_RE.test(raw)) {
    canonical = raw.replace(/[٫/]/g, ".");
  } else if (DECIMAL_COMMA_RE.test(raw)) {
    canonical = raw.replace(/[,،]/g, ".");
  }

  if (!canonical) return null;
  const value = Number(canonical);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function parseQuantity(phrase: string): number | null {
  const numeric = parseNumericToken(phrase);
  if (numeric !== null) return numeric;

  const mixedFraction = phrase.match(NUMERIC_PLUS_FRACTION_RE);
  if (mixedFraction) {
    const base = parseNumericToken(mixedFraction[1]);
    if (base !== null && Number.isInteger(base)) {
      return base + PERSIAN_FRACTIONS[mixedFraction[2]];
    }
    return null;
  }

  return parsePersianNumberWords(phrase);
}

type SegmentResult = {
  quantity: number;
  unit: number;
  nextIndex: number;
};

function findUnitSegment(
  tokens: readonly string[],
  startIndex: number,
): SegmentResult | null {
  for (let i = startIndex; i < tokens.length; i += 1) {
    const unit = UNIT_MULTIPLIERS[tokens[i]];
    if (unit === undefined) continue;

    const quantityPhrase = tokens.slice(startIndex, i).join(" ");
    const quantity = parseQuantity(quantityPhrase);
    if (quantity === null) return null;

    return { quantity, unit, nextIndex: i + 1 };
  }
  return null;
}

function parseTrailingSubValue(
  restTokens: readonly string[],
  primaryUnit: number,
): number | null {
  const restPhrase = restTokens.join(" ");

  if (restPhrase in PERSIAN_FRACTIONS) {
    return PERSIAN_FRACTIONS[restPhrase] * primaryUnit;
  }

  const subSegment = findUnitSegment(restTokens, 0);
  if (subSegment) {
    const hasLeftovers = subSegment.nextIndex !== restTokens.length;
    if (hasLeftovers || subSegment.unit >= primaryUnit) return null;
    return subSegment.quantity * subSegment.unit;
  }

  const subValue = parseQuantity(restPhrase);
  if (subValue === null || !Number.isInteger(subValue) || subValue >= 1000) {
    return null;
  }
  return subValue * (primaryUnit / 1_000);
}

/**
 * Parses a standalone Persian, colloquial, or shorthand price string into
 * positive integer Tomans (PRD FR-12). Returns `null` for invalid or non-price input.
 */
export function parsePrice(input: string): number | null {
  const normalized = normalizePersian(input);
  if (!normalized) return null;

  const { body, currencyFactor } = stripCurrency(normalized);
  if (!body) return null;

  const spaced = body.replace(ATTACHED_UNIT_RE, "$1 $2");
  const tokens = spaced.split(" ").filter(Boolean);
  const firstSegment = findUnitSegment(tokens, 0);

  let rawTomans: number;
  if (!firstSegment) {
    const bareNumber = parseNumericToken(body);
    if (bareNumber === null) return null;
    rawTomans = bareNumber;
  } else if (firstSegment.nextIndex === tokens.length) {
    rawTomans = firstSegment.quantity * firstSegment.unit;
  } else {
    if (
      !Number.isInteger(firstSegment.quantity) ||
      tokens[firstSegment.nextIndex] !== "و"
    ) {
      return null;
    }

    const restTokens = tokens.slice(firstSegment.nextIndex + 1);
    const subAmount = parseTrailingSubValue(restTokens, firstSegment.unit);
    if (subAmount === null) return null;
    rawTomans = firstSegment.quantity * firstSegment.unit + subAmount;
  }

  const tomans = rawTomans * currencyFactor;
  if (!Number.isFinite(tomans) || tomans < 1) return null;

  const rounded = Math.round(tomans);
  return Number.isSafeInteger(rounded) && rounded > 0 ? rounded : null;
}
