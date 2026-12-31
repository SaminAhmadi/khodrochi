import {
  bodyPanelSchema,
  type BodyConditionFilter,
  type BodyPanel,
  type Car,
  type CarSource,
  type PanelStatus,
  type SearchFilters,
} from "../schemas/car.schema";
import { toPersianSearchKey } from "../text/normalizePersian";
import {
  gearboxToCanonicalToken,
  resolveBrandKey,
  resolveCityKey,
  tokenizeCarText,
} from "./carSynonyms";

export const MAX_MINOR_PAINTED_PANELS = 2;

const STRUCTURAL_PANELS: ReadonlySet<BodyPanel> = new Set(["roof", "pillars"]);

/**
 * Accepts both full `SearchFilters` outputs from `searchFiltersSchema.parse()`
 * and partial filter objects constructed by callers/UI chip edits.
 */
export type SearchFilterCriteria = Partial<SearchFilters>;

export type BodyPaintInput = Partial<Record<BodyPanel, PanelStatus>>;

export type BodyPaintSummary = {
  readonly paintedCount: number;
  readonly replacedCount: number;
  readonly hasStructuralDamage: boolean;
};

export type PerSourceCounts = Readonly<Record<CarSource, number>>;

type PreparedTextCriteria = {
  readonly brandKey: string | null;
  readonly modelTokens: readonly string[] | null;
  readonly cityKey: string | null;
};

/**
 * Counts painted and replaced panels across all 8 canonical body panels and
 * flags structural (`roof` or `pillars`) non-original panels.
 */
export function summarizeBodyPaint(bodyPaint: BodyPaintInput): BodyPaintSummary {
  let paintedCount = 0;
  let replacedCount = 0;
  let hasStructuralDamage = false;

  for (const panel of bodyPanelSchema.options) {
    const status = bodyPaint[panel] ?? "original";
    if (status === "painted") {
      paintedCount += 1;
    } else if (status === "replaced") {
      replacedCount += 1;
    }

    if (STRUCTURAL_PANELS.has(panel) && status !== "original") {
      hasStructuralDamage = true;
    }
  }

  return { paintedCount, replacedCount, hasStructuralDamage };
}

/**
 * Evaluates `bodyCondition` filter rules (docs/features/search.md):
 * - `clean`: 0 painted, 0 replaced.
 * - `minor_paint`: <= 2 painted, 0 replaced, and untouched `roof` + `pillars` (includes clean).
 * - `any` / `undefined`: no constraint.
 */
export function matchesBodyCondition(
  bodyPaint: BodyPaintInput,
  condition: BodyConditionFilter | undefined,
): boolean {
  if (condition === undefined || condition === "any") {
    return true;
  }

  const summary = summarizeBodyPaint(bodyPaint);
  if (condition === "clean") {
    return summary.paintedCount === 0 && summary.replacedCount === 0;
  }

  return (
    summary.replacedCount === 0 &&
    !summary.hasStructuralDamage &&
    summary.paintedCount <= MAX_MINOR_PAINTED_PANELS
  );
}

function prepareTextCriteria(
  filters: SearchFilterCriteria,
): PreparedTextCriteria {
  const brandKey =
    filters.brand !== undefined ? resolveBrandKey(filters.brand) : null;
  const cityKey =
    filters.city !== undefined ? resolveCityKey(filters.city) : null;

  let modelTokens: readonly string[] | null = null;
  if (filters.model !== undefined) {
    const tokens = tokenizeCarText(filters.model);
    if (tokens.length > 0) {
      modelTokens = tokens;
    }
  }

  return { brandKey, modelTokens, cityKey };
}

function matchesBrandKey(car: Car, targetBrandKey: string): boolean {
  if (toPersianSearchKey(car.brand) === targetBrandKey) {
    return true;
  }

  // Sub-brand prefix match so `{ brand: "پژو" }` matches IKCO's "پژو ۲۰۶ / ۲۰۷ / پارس".
  return tokenizeCarText(car.model)[0] === targetBrandKey;
}

function matchesModelTokens(car: Car, queryTokens: readonly string[]): boolean {
  const fullCarText = car.trim
    ? `${car.brand} ${car.model} ${car.trim}`
    : `${car.brand} ${car.model}`;
  const carTokenSet = new Set(tokenizeCarText(fullCarText));
  // Include canonical gearbox token so `{ model: "تارا اتومات" }` or `{ model: "النترا اتومات" }`
  // matches listings even when `trim` omits "اتوماتیک" or uses a different phrasing.
  carTokenSet.add(gearboxToCanonicalToken(car.gearbox));

  return queryTokens.every((token) => carTokenSet.has(token));
}

function matchesPreparedFilters(
  car: Car,
  filters: SearchFilterCriteria,
  text: PreparedTextCriteria,
): boolean {
  // Check fast integer/enum/panel predicates first before NFKC string normalization.
  if (filters.gearbox !== undefined && car.gearbox !== filters.gearbox) {
    return false;
  }
  if (filters.minYear !== undefined && car.year < filters.minYear) {
    return false;
  }
  if (filters.maxYear !== undefined && car.year > filters.maxYear) {
    return false;
  }
  if (
    filters.minPriceToman !== undefined &&
    car.priceToman < filters.minPriceToman
  ) {
    return false;
  }
  if (
    filters.maxPriceToman !== undefined &&
    car.priceToman > filters.maxPriceToman
  ) {
    return false;
  }
  if (
    filters.maxMileageKm !== undefined &&
    car.mileageKm > filters.maxMileageKm
  ) {
    return false;
  }
  if (!matchesBodyCondition(car.bodyPaint, filters.bodyCondition)) {
    return false;
  }
  if (text.cityKey !== null && toPersianSearchKey(car.city) !== text.cityKey) {
    return false;
  }
  if (text.brandKey !== null && !matchesBrandKey(car, text.brandKey)) {
    return false;
  }
  if (
    text.modelTokens !== null &&
    !matchesModelTokens(car, text.modelTokens)
  ) {
    return false;
  }

  return true;
}

/**
 * Pure predicate checking whether a single car satisfies all active `SearchFilters`.
 */
export function matchesFilters(
  car: Car,
  filters: SearchFilterCriteria,
): boolean {
  return matchesPreparedFilters(car, filters, prepareTextCriteria(filters));
}

/**
 * Deterministically filters `cars` against `SearchFilterCriteria`, pre-normalizing
 * text filter tokens once per call and preserving input order.
 */
export function applyFilters(
  cars: readonly Car[],
  filters: SearchFilterCriteria,
): Car[] {
  const preparedText = prepareTextCriteria(filters);
  return cars.filter((car) =>
    matchesPreparedFilters(car, filters, preparedText),
  );
}

/**
 * Tallies exact listing counts across all four platforms for `RoadTracker` (PRD FR-20 / E5).
 */
export function countBySource(cars: readonly Car[]): PerSourceCounts {
  const counts: Record<CarSource, number> = {
    divar: 0,
    bama: 0,
    sheypoor: 0,
    khodro45: 0,
  };

  for (const car of cars) {
    counts[car.source] += 1;
  }

  return Object.freeze(counts);
}
