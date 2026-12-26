import type { Car } from "../schemas/car.schema";
import {
  applyFilters,
  countBySource,
  type PerSourceCounts,
  type SearchFilterCriteria,
} from "./applyFilters";
import { sortByRelevance, type RelevanceConfig } from "./relevance";

export type SearchCarsOptions = {
  readonly currentShamsiYear: number;
  readonly nowMs: number;
  readonly secondaryScore?: (car: Car) => number;
  readonly relevanceConfig?: RelevanceConfig;
};

export type SearchOutcome = {
  readonly results: readonly Car[];
  readonly total: number;
  readonly perSourceCounts: PerSourceCounts;
};

/**
 * Pure end-to-end deterministic search pipeline: filters `cars`, ranks matches
 * by soft-signal relevance (plus optional M4 `secondaryScore`), and computes
 * exact per-platform counts for `RoadTracker` (FR-20, FR-24).
 */
export function searchCars(
  cars: readonly Car[],
  filters: SearchFilterCriteria,
  options: SearchCarsOptions,
): SearchOutcome {
  const matched = applyFilters(cars, filters);
  const sorted = sortByRelevance(
    matched,
    {
      currentShamsiYear: options.currentShamsiYear,
      nowMs: options.nowMs,
      filters,
      config: options.relevanceConfig,
    },
    options.secondaryScore,
  );
  const results = Object.freeze(sorted);

  return {
    results,
    total: results.length,
    perSourceCounts: countBySource(results),
  };
}
