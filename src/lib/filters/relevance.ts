import type { Car } from "../schemas/car.schema";
import {
  summarizeBodyPaint,
  type SearchFilterCriteria,
} from "./applyFilters";

const MS_PER_DAY = 86_400_000;
const SCORE_EPSILON = 1e-9;

export type RelevanceConfig = {
  readonly weights: {
    readonly body: number;
    readonly mileage: number;
    readonly recency: number;
    readonly budgetFit: number;
  };
  readonly expectedKmPerYear: number;
  readonly newCarMileageBaselineKm: number;
  readonly maxMileageRatio: number;
  readonly recencyWindowDays: number;
  readonly budgetFitFloorRatio: number;
  readonly paintPenalties: {
    readonly paintedPanel: number;
    readonly replacedPanel: number;
    readonly structuralDamage: number;
  };
};

/**
 * Default soft-signal relevance weights for FR-24 / Decision 0013.
 * Car condition (`body` + `mileage` = 75%) outweighs listing `recency` (10%) so
 * cleaner, lower-mileage listings outrank older-model painted cars posted later.
 * M4 plugs `dealScore` into `sortByRelevance` via `secondaryScore`.
 */
export const RELEVANCE_CONFIG: RelevanceConfig = {
  weights: {
    body: 45,
    mileage: 30,
    recency: 10,
    budgetFit: 15,
  },
  expectedKmPerYear: 20_000,
  newCarMileageBaselineKm: 15_000,
  maxMileageRatio: 2,
  recencyWindowDays: 30,
  budgetFitFloorRatio: 0.4,
  paintPenalties: {
    paintedPanel: 0.25,
    replacedPanel: 0.4,
    structuralDamage: 0.35,
  },
};

export type RelevanceContext = {
  readonly currentShamsiYear: number;
  readonly nowMs: number;
  readonly filters?: SearchFilterCriteria;
  readonly config?: RelevanceConfig;
};

function clampUnit(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function computeBodySignal(car: Car, config: RelevanceConfig): number {
  const summary = summarizeBodyPaint(car.bodyPaint);
  const { paintedPanel, replacedPanel, structuralDamage } =
    config.paintPenalties;
  const penalty =
    summary.paintedCount * paintedPanel +
    summary.replacedCount * replacedPanel +
    (summary.hasStructuralDamage ? structuralDamage : 0);

  return clampUnit(1 - penalty);
}

function computeMileageSignal(
  car: Car,
  currentShamsiYear: number,
  config: RelevanceConfig,
): number {
  const ageYears = Math.max(0, currentShamsiYear - car.year);
  const baselineKm =
    ageYears === 0
      ? config.newCarMileageBaselineKm
      : ageYears * config.expectedKmPerYear;
  const ratio = car.mileageKm / baselineKm;

  return clampUnit(1 - ratio / config.maxMileageRatio);
}

function computeRecencySignal(
  postedMs: number,
  nowMs: number,
  config: RelevanceConfig,
): number {
  if (!Number.isFinite(postedMs)) return 0;
  // Quantize to whole days so second-level timestamp differences don't create false precision
  // that prevents M4 `secondaryScore` (deal score) tie-breaks from firing.
  const ageDays = Math.floor(Math.max(0, (nowMs - postedMs) / MS_PER_DAY));
  return clampUnit(1 - ageDays / config.recencyWindowDays);
}

function computeBudgetFitSignal(
  priceToman: number,
  maxPriceToman: number,
  config: RelevanceConfig,
): number {
  const ratio = priceToman / maxPriceToman;
  if (ratio > 1) return 0;
  const floor = config.budgetFitFloorRatio;
  return clampUnit((ratio - floor) / (1 - floor));
}

/**
 * Computes a deterministic integer 0–100 relevance score from soft signals (Decision 0013)
 * using injected `currentShamsiYear` and `nowMs` (Decision 0014 — never reads the clock).
 */
export function scoreRelevance(car: Car, context: RelevanceContext): number {
  const config = context.config ?? RELEVANCE_CONFIG;
  const { weights } = config;
  const maxPrice = context.filters?.maxPriceToman;
  const useBudgetFit = maxPrice !== undefined && maxPrice > 0;

  const postedMs = Date.parse(car.postedAt);
  const bodySignal = computeBodySignal(car, config);
  const mileageSignal = computeMileageSignal(
    car,
    context.currentShamsiYear,
    config,
  );
  const recencySignal = computeRecencySignal(postedMs, context.nowMs, config);

  let weightedSum =
    bodySignal * weights.body +
    mileageSignal * weights.mileage +
    recencySignal * weights.recency;
  let totalWeight = weights.body + weights.mileage + weights.recency;

  if (useBudgetFit) {
    weightedSum +=
      computeBudgetFitSignal(car.priceToman, maxPrice, config) *
      weights.budgetFit;
    totalWeight += weights.budgetFit;
  }

  if (totalWeight <= 0) return 0;

  return Math.round((weightedSum / totalWeight) * 100);
}

/**
 * Returns a new `Car[]` ordered by descending integer relevance, then optional
 * `secondaryScore` (M4 deal-score hook), then newer `postedAt`, then `id` ascending.
 */
export function sortByRelevance(
  cars: readonly Car[],
  context: RelevanceContext,
  secondaryScore?: (car: Car) => number,
): Car[] {
  const decorated = cars.map((car) => {
    const rawPostedMs = Date.parse(car.postedAt);
    return {
      car,
      relevance: scoreRelevance(car, context),
      secondary: secondaryScore ? secondaryScore(car) : 0,
      postedMs: Number.isFinite(rawPostedMs) ? rawPostedMs : 0,
    };
  });

  decorated.sort((a, b) => {
    if (b.relevance !== a.relevance) {
      return b.relevance - a.relevance;
    }

    if (secondaryScore) {
      const secondaryDiff = b.secondary - a.secondary;
      if (Math.abs(secondaryDiff) > SCORE_EPSILON) {
        return secondaryDiff;
      }
    }

    if (b.postedMs !== a.postedMs) {
      return b.postedMs - a.postedMs;
    }

    return a.car.id.localeCompare(b.car.id);
  });

  return decorated.map((entry) => entry.car);
}
