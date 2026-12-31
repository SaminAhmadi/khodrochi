import { toPersianDigits } from "../format/persian";

export type FormatPriceOptions = {
  compact?: boolean;
  withCurrency?: boolean;
};

const BILLION = 1_000_000_000;
const MILLION = 1_000_000;
const THOUSAND = 1_000;

// Values whose rounded Million (1 decimal) or Thousand (1 decimal) display would
// reach 1000.0 promote cleanly into the next magnitude band ("۱ میلیارد" / "۱ میلیون").
const BILLION_PROMOTION_THRESHOLD = 999_950_000;
const MILLION_PROMOTION_THRESHOLD = 999_950;

const PERSIAN_DECIMAL_SEPARATOR = "\u066B";
const UNKNOWN_PRICE_LABEL = "نامشخص";
const ZERO_PRICE_LABEL = "۰ تومان";
const CURRENCY_SUFFIX = " تومان";

type MagnitudeBand = {
  readonly divisor: number;
  readonly maxDecimals: 1 | 2;
  readonly label: string;
  readonly compactLabel: string;
};

const BILLION_BAND: MagnitudeBand = {
  divisor: BILLION,
  maxDecimals: 2,
  label: "میلیارد",
  compactLabel: "ب",
};

const MILLION_BAND: MagnitudeBand = {
  divisor: MILLION,
  maxDecimals: 1,
  label: "میلیون",
  compactLabel: "م",
};

const THOUSAND_BAND: MagnitudeBand = {
  divisor: THOUSAND,
  maxDecimals: 1,
  label: "هزار",
  compactLabel: "هزار",
};

/**
 * Formats `roundedToman / divisor` to at most `maxDecimals` fractional digits
 * using integer step rounding so binary floating-point midpoints (e.g. 1.005B)
 * round half-up deterministically without IEEE-754 `.toFixed()` drift.
 */
function formatScaledMagnitude(
  roundedToman: number,
  divisor: number,
  maxDecimals: 1 | 2,
): string {
  const scale = 10 ** maxDecimals;
  const step = divisor / scale;
  const quotient = Math.floor(roundedToman / step);
  const remainder = roundedToman % step;
  const scaledUnits = remainder * 2 >= step ? quotient + 1 : quotient;

  const wholePart = Math.floor(scaledUnits / scale);
  const fractionalPart = scaledUnits % scale;

  if (fractionalPart === 0) {
    return toPersianDigits(wholePart);
  }

  const trimmedFraction = String(fractionalPart)
    .padStart(maxDecimals, "0")
    .replace(/0+$/, "");

  return `${toPersianDigits(wholePart)}${PERSIAN_DECIMAL_SEPARATOR}${toPersianDigits(trimmedFraction)}`;
}

function selectMagnitudeBand(roundedToman: number): MagnitudeBand {
  if (roundedToman >= BILLION_PROMOTION_THRESHOLD) {
    return BILLION_BAND;
  }
  if (roundedToman >= MILLION_PROMOTION_THRESHOLD) {
    return MILLION_BAND;
  }
  return THOUSAND_BAND;
}

/**
 * Formats a Toman amount into idiomatic spoken Persian units (`هزار`, `میلیون`,
 * `میلیارد` or compact `م` / `ب`) with Persian digits and `٫` (`\u066B`) decimal
 * separator. Returns `"نامشخص"` for negative or non-finite inputs.
 */
export function formatPrice(
  priceToman: number,
  options?: FormatPriceOptions,
): string {
  if (!Number.isFinite(priceToman) || priceToman < 0) {
    return UNKNOWN_PRICE_LABEL;
  }

  const rounded = Math.round(priceToman);
  if (rounded === 0) {
    return ZERO_PRICE_LABEL;
  }

  if (rounded < THOUSAND) {
    return `${toPersianDigits(rounded)}${CURRENCY_SUFFIX}`;
  }

  const band = selectMagnitudeBand(rounded);
  const formattedNumber = formatScaledMagnitude(
    rounded,
    band.divisor,
    band.maxDecimals,
  );
  const unitLabel = options?.compact ? band.compactLabel : band.label;
  const currencySuffix = options?.withCurrency ? CURRENCY_SUFFIX : "";

  return `${formattedNumber} ${unitLabel}${currencySuffix}`;
}
