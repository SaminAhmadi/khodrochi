const TEHRAN_PERSIAN_YEAR_FORMATTER = new Intl.DateTimeFormat(
  "en-US-u-ca-persian",
  {
    year: "numeric",
    timeZone: "Asia/Tehran",
  },
);

/**
 * Pure conversion from a UTC/JS `Date` instance to its Shamsi (Solar Hijri)
 * calendar year in `Asia/Tehran` (Decision 0014 — never reads the system clock).
 */
export function dateToShamsiYear(date: Date): number {
  if (Number.isNaN(date.getTime())) {
    throw new RangeError("Invalid Date passed to dateToShamsiYear.");
  }

  const parts = TEHRAN_PERSIAN_YEAR_FORMATTER.formatToParts(date);
  const yearPart = parts.find((part) => part.type === "year");
  /* v8 ignore next -- Intl.DateTimeFormat with year:"numeric" always emits a year part */
  if (!yearPart) throw new RangeError("Unable to format Shamsi year.");

  return Number(yearPart.value);
}
