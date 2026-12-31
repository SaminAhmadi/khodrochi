const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;

/**
 * Replaces ASCII digits (0-9) with Persian digits (۰-۹).
 */
export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => {
    const index = Number(digit);
    return PERSIAN_DIGITS[index] ?? digit;
  });
}
