import { formatMileage } from "../format/mileage";
import { toPersianDigits } from "../format/persian";
import { formatPrice } from "../price/formatPrice";
import type { Car, SearchFilters } from "../schemas/car.schema";
import {
  MAX_MINOR_PAINTED_PANELS,
  summarizeBodyPaint,
  type SearchFilterCriteria,
} from "./applyFilters";
import {
  formatBrandDisplayLabel,
  formatCityDisplayLabel,
  formatModelDisplayLabel,
  resolveBrandKey,
  resolveCityKey,
  tokenizeCarText,
} from "./carSynonyms";

export type FilterChipId =
  | "brand"
  | "model"
  | "city"
  | "gearbox"
  | "bodyCondition"
  | "price"
  | "year"
  | "maxMileageKm";

export type FilterChipIcon =
  | "brand"
  | "model"
  | "city"
  | "gearbox"
  | "body"
  | "price"
  | "year"
  | "mileage";

export type FilterFieldKey = keyof SearchFilters;

export type FilterChipModel = {
  readonly id: FilterChipId;
  readonly keys: readonly FilterFieldKey[];
  readonly icon: FilterChipIcon;
  readonly label: string;
};

const CHIP_KEYS: Readonly<Record<FilterChipId, readonly FilterFieldKey[]>> = {
  brand: ["brand"],
  model: ["model"],
  city: ["city"],
  gearbox: ["gearbox"],
  bodyCondition: ["bodyCondition"],
  price: ["minPriceToman", "maxPriceToman"],
  year: ["minYear", "maxYear"],
  maxMileageKm: ["maxMileageKm"],
};

const SIGNIFICANT_BUDGET_HEADROOM_TOMAN = 50_000_000;
const EXPECTED_KM_PER_YEAR = 20_000;
const NEW_CAR_BASELINE_KM = 15_000;
const LOW_MILEAGE_RATIO = 0.75;

function buildPriceChipLabel(
  minPriceToman: number | undefined,
  maxPriceToman: number | undefined,
): string | null {
  if (minPriceToman !== undefined && maxPriceToman !== undefined) {
    if (minPriceToman === maxPriceToman) {
      return `حدود ${formatPrice(maxPriceToman)}`;
    }
    return `از ${formatPrice(minPriceToman)} تا ${formatPrice(maxPriceToman)}`;
  }
  if (maxPriceToman !== undefined) {
    return `تا ${formatPrice(maxPriceToman)}`;
  }
  if (minPriceToman !== undefined) {
    return `از ${formatPrice(minPriceToman)}`;
  }
  return null;
}

function buildYearChipLabel(
  minYear: number | undefined,
  maxYear: number | undefined,
): string | null {
  if (minYear !== undefined && maxYear !== undefined) {
    if (minYear === maxYear) {
      return `مدل ${toPersianDigits(minYear)}`;
    }
    return `مدل ${toPersianDigits(minYear)} تا ${toPersianDigits(maxYear)}`;
  }
  if (minYear !== undefined) {
    return `از مدل ${toPersianDigits(minYear)}`;
  }
  if (maxYear !== undefined) {
    return `تا مدل ${toPersianDigits(maxYear)}`;
  }
  return null;
}

/**
 * Projects `SearchFilterCriteria` into ordered Persian-only UI chip descriptors (PRD FR-22).
 * Translates English/alias brand, city, and model inputs into canonical Persian copy.
 */
export function describeFilterChips(
  filters: SearchFilterCriteria,
): FilterChipModel[] {
  const chips: FilterChipModel[] = [];

  const brand = filters.brand?.trim();
  if (brand) {
    chips.push({
      id: "brand",
      keys: CHIP_KEYS.brand,
      icon: "brand",
      label: formatBrandDisplayLabel(brand),
    });
  }

  const model = filters.model?.trim();
  if (model) {
    chips.push({
      id: "model",
      keys: CHIP_KEYS.model,
      icon: "model",
      label: formatModelDisplayLabel(model),
    });
  }

  const city = filters.city?.trim();
  if (city) {
    chips.push({
      id: "city",
      keys: CHIP_KEYS.city,
      icon: "city",
      label: formatCityDisplayLabel(city),
    });
  }

  if (filters.gearbox !== undefined) {
    chips.push({
      id: "gearbox",
      keys: CHIP_KEYS.gearbox,
      icon: "gearbox",
      label: filters.gearbox === "automatic" ? "اتومات" : "دنده‌ای",
    });
  }

  if (filters.bodyCondition === "clean") {
    chips.push({
      id: "bodyCondition",
      keys: CHIP_KEYS.bodyCondition,
      icon: "body",
      label: "بی‌رنگ",
    });
  } else if (filters.bodyCondition === "minor_paint") {
    chips.push({
      id: "bodyCondition",
      keys: CHIP_KEYS.bodyCondition,
      icon: "body",
      label: "حداکثر ۲ لکه رنگ",
    });
  }

  const priceLabel = buildPriceChipLabel(
    filters.minPriceToman,
    filters.maxPriceToman,
  );
  if (priceLabel !== null) {
    chips.push({
      id: "price",
      keys: CHIP_KEYS.price,
      icon: "price",
      label: priceLabel,
    });
  }

  const yearLabel = buildYearChipLabel(filters.minYear, filters.maxYear);
  if (yearLabel !== null) {
    chips.push({
      id: "year",
      keys: CHIP_KEYS.year,
      icon: "year",
      label: yearLabel,
    });
  }

  if (filters.maxMileageKm !== undefined) {
    const label =
      filters.maxMileageKm === 0
        ? "صفر کیلومتر"
        : `تا ${formatMileage(filters.maxMileageKm)}`;
    chips.push({
      id: "maxMileageKm",
      keys: CHIP_KEYS.maxMileageKm,
      icon: "mileage",
      label,
    });
  }

  return chips;
}

/**
 * Returns a new `SearchFilterCriteria` with the fields belonging to `chipIds` removed.
 */
export function removeFilterChips(
  filters: SearchFilterCriteria,
  chipIds: readonly FilterChipId[],
): SearchFilterCriteria {
  const next: SearchFilterCriteria = { ...filters };
  for (const chipId of chipIds) {
    for (const key of CHIP_KEYS[chipId]) {
      delete next[key];
    }
  }
  return next;
}

/**
 * Returns a new `SearchFilterCriteria` with the fields belonging to `chipId` removed.
 */
export function removeFilterChip(
  filters: SearchFilterCriteria,
  chipId: FilterChipId,
): SearchFilterCriteria {
  return removeFilterChips(filters, [chipId]);
}

function normalizeBodyCondition(
  value: SearchFilters["bodyCondition"],
): "clean" | "minor_paint" | undefined {
  return value === "any" ? undefined : value;
}

/**
 * Checks whether `current` differs semantically from `original` so `FilterChipBar`
 * knows when to display the «بازگردانی فیلترها» restore action (Decision 0017).
 */
export function hasFiltersChanged(
  current: SearchFilterCriteria,
  original: SearchFilterCriteria,
): boolean {
  const curBrand = current.brand ? resolveBrandKey(current.brand) : null;
  const origBrand = original.brand ? resolveBrandKey(original.brand) : null;
  if (curBrand !== origBrand) return true;

  const curCity = current.city ? resolveCityKey(current.city) : null;
  const origCity = original.city ? resolveCityKey(original.city) : null;
  if (curCity !== origCity) return true;

  const curModel = current.model ? tokenizeCarText(current.model).join(" ") : "";
  const origModel = original.model
    ? tokenizeCarText(original.model).join(" ")
    : "";
  if (curModel !== origModel) return true;

  return (
    current.gearbox !== original.gearbox ||
    normalizeBodyCondition(current.bodyCondition) !==
      normalizeBodyCondition(original.bodyCondition) ||
    current.minPriceToman !== original.minPriceToman ||
    current.maxPriceToman !== original.maxPriceToman ||
    current.minYear !== original.minYear ||
    current.maxYear !== original.maxYear ||
    current.maxMileageKm !== original.maxMileageKm
  );
}

/**
 * Builds a concise, truthful 1–2 clause Persian match-reason pill for `CarCard`
 * (PRD G2 & FR-23) using only verified listing attributes and active filters.
 */
export function buildMatchReason(
  car: Car,
  filters: SearchFilterCriteria,
  currentShamsiYear: number,
): string {
  const reasons: string[] = [];
  const paint = summarizeBodyPaint(car.bodyPaint);

  if (paint.paintedCount === 0 && paint.replacedCount === 0) {
    reasons.push("بی‌رنگ");
  } else if (
    paint.replacedCount === 0 &&
    !paint.hasStructuralDamage &&
    paint.paintedCount <= MAX_MINOR_PAINTED_PANELS
  ) {
    reasons.push(`${toPersianDigits(paint.paintedCount)} لکه رنگ جزئی`);
  }

  if (
    filters.maxPriceToman !== undefined &&
    car.priceToman <= filters.maxPriceToman
  ) {
    const headroom = filters.maxPriceToman - car.priceToman;
    if (headroom >= SIGNIFICANT_BUDGET_HEADROOM_TOMAN) {
      reasons.push(`${formatPrice(headroom)} زیر سقف بودجه`);
    } else {
      reasons.push("در محدوده بودجه");
    }
  }

  if (reasons.length < 2) {
    if (car.mileageKm === 0) {
      reasons.push("صفر کیلومتر");
    } else {
      const ageYears = Math.max(0, currentShamsiYear - car.year);
      const expectedKm =
        ageYears === 0 ? NEW_CAR_BASELINE_KM : ageYears * EXPECTED_KM_PER_YEAR;
      if (car.mileageKm <= expectedKm * LOW_MILEAGE_RATIO) {
        reasons.push("کم‌کارکرد");
      }
    }
  }

  if (reasons.length < 2 && car.year >= currentShamsiYear - 1) {
    reasons.push(`مدل ${toPersianDigits(car.year)}`);
  }

  if (reasons.length < 2 && filters.gearbox !== undefined) {
    reasons.push(car.gearbox === "automatic" ? "اتومات" : "دنده‌ای");
  }

  if (reasons.length < 2 && filters.city !== undefined) {
    reasons.push(car.city);
  }

  if (reasons.length === 0) {
    reasons.push(`مدل ${toPersianDigits(car.year)}`);
  }

  return reasons.slice(0, 2).join(" · ");
}
