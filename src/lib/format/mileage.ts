import { toPersianDigits } from "./persian";

export type FormatMileageOptions = {
  compact?: boolean;
};

const THOUSAND_KM = 1_000;
const HUNDRED_KM = 100;
const TENTHS_PER_UNIT = 10;
const PERSIAN_DECIMAL_SEPARATOR = "\u066B";

const UNKNOWN_MILEAGE_LABEL = "نامشخص";
const ZERO_MILEAGE_FULL = "صفر کیلومتر";
const ZERO_MILEAGE_COMPACT = "صفر";
const KM_SUFFIX = "کیلومتر";
const THOUSAND_KM_FULL_SUFFIX = "هزار کیلومتر";
const THOUSAND_KM_COMPACT_SUFFIX = "هزار";

function formatThousandsValue(roundedKm: number): string {
  // Round in integer hundred-km steps so half-way values (e.g. 2_550 -> 25.5)
  // stay exact in IEEE-754 binary64 instead of drifting through / 1_000.
  const tenths = Math.round(roundedKm / HUNDRED_KM);
  const whole = Math.trunc(tenths / TENTHS_PER_UNIT);
  const fraction = tenths % TENTHS_PER_UNIT;

  if (fraction === 0) {
    return toPersianDigits(whole);
  }

  return `${toPersianDigits(whole)}${PERSIAN_DECIMAL_SEPARATOR}${toPersianDigits(fraction)}`;
}

/**
 * Formats a car's mileage (in kilometers) as Persian UI copy with Persian
 * digits (`۰–۹`) and the Persian decimal separator (`٫`).
 */
export function formatMileage(
  mileageKm: number,
  options?: FormatMileageOptions,
): string {
  if (!Number.isFinite(mileageKm) || mileageKm < 0) {
    return UNKNOWN_MILEAGE_LABEL;
  }

  const compact = options?.compact === true;
  const rounded = Math.round(mileageKm);

  if (rounded === 0) {
    return compact ? ZERO_MILEAGE_COMPACT : ZERO_MILEAGE_FULL;
  }

  if (rounded < THOUSAND_KM) {
    return `${toPersianDigits(rounded)} ${KM_SUFFIX}`;
  }

  const suffix = compact ? THOUSAND_KM_COMPACT_SUFFIX : THOUSAND_KM_FULL_SUFFIX;
  return `${formatThousandsValue(rounded)} ${suffix}`;
}
