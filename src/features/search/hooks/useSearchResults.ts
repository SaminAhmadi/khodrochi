"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  defaultCarRepository,
  type CarRepository,
} from "@/data/repositories/carRepository";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import {
  buildMatchReason,
  removeFilterChip,
  type FilterChipId,
} from "@/lib/filters/describeFilters";
import { searchCars, type SearchOutcome } from "@/lib/filters/searchCars";
import { dateToShamsiYear } from "@/lib/format/shamsiDate";
import type { Car } from "@/lib/schemas/car.schema";
import type { CarCarouselItem } from "../components/CarCarousel";

type DatasetState =
  | { readonly status: "loading" }
  | { readonly status: "error" }
  | {
      readonly status: "ready";
      readonly cars: readonly Car[];
      readonly nowMs: number;
      readonly currentShamsiYear: number;
    };

export type SearchResultsStatus = DatasetState["status"];

export type UseSearchResultsOptions = {
  /** Filters first extracted for this search; target of «بازگردانی فیلترها» (Decision 0017). */
  originalFilters: SearchFilterCriteria;
  /** Controlled current filters (e.g. persisted on a chat message, Decision 0011). */
  filters?: SearchFilterCriteria;
  onFiltersChange?: (next: SearchFilterCriteria) => void;
  repository?: CarRepository;
  /** Pins "now" for deterministic results; otherwise the clock is read once per load (Decision 0014). */
  referenceDate?: Date;
};

export type UseSearchResultsResult = {
  readonly status: SearchResultsStatus;
  readonly filters: SearchFilterCriteria;
  readonly originalFilters: SearchFilterCriteria;
  readonly outcome: SearchOutcome | null;
  readonly carouselItems: readonly CarCarouselItem[];
  readonly removeChip: (chipId: FilterChipId) => void;
  readonly restoreFilters: () => void;
  readonly replaceFilters: (next: SearchFilterCriteria) => void;
  readonly clearAllFilters: () => void;
  readonly retryLoad: () => void;
};

/**
 * Loads the listing dataset once per attempt through `CarRepository` (Decision 0010).
 * State only changes inside async callbacks or event handlers, never synchronously in render.
 */
function useCarDataset(repository: CarRepository, referenceDate?: Date) {
  const [dataset, setDataset] = useState<DatasetState>({ status: "loading" });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const referenceMs = referenceDate?.getTime();

  useEffect(() => {
    let cancelled = false;

    repository.list().then(
      (cars) => {
        if (cancelled) return;
        const nowMs = referenceMs ?? Date.now();
        setDataset({
          status: "ready",
          cars,
          nowMs,
          currentShamsiYear: dateToShamsiYear(new Date(nowMs)),
        });
      },
      () => {
        // The failure is surfaced to the user as a retryable error state.
        if (!cancelled) setDataset({ status: "error" });
      },
    );

    return () => {
      cancelled = true;
    };
  }, [repository, loadAttempt, referenceMs]);

  const retryLoad = useCallback(() => {
    setDataset({ status: "loading" });
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  return { dataset, retryLoad };
}

/**
 * Client-side search state for one search answer (PRD FR-20…FR-25, Exit Criterion E4).
 * Chip removal, restore, and relax suggestions only re-run pure `searchCars` in memory;
 * they never call the repository, `fetch`, or the LLM again.
 */
export function useSearchResults({
  originalFilters,
  filters,
  onFiltersChange,
  repository = defaultCarRepository,
  referenceDate,
}: UseSearchResultsOptions): UseSearchResultsResult {
  const { dataset, retryLoad } = useCarDataset(repository, referenceDate);
  const [internalFilters, setInternalFilters] =
    useState<SearchFilterCriteria>(originalFilters);

  const isControlled = filters !== undefined;
  const currentFilters = isControlled ? filters : internalFilters;

  const commitFilters = useCallback(
    (next: SearchFilterCriteria) => {
      if (!isControlled) setInternalFilters(next);
      onFiltersChange?.(next);
    },
    [isControlled, onFiltersChange],
  );

  const outcome = useMemo(() => {
    if (dataset.status !== "ready") return null;
    return searchCars(dataset.cars, currentFilters, {
      currentShamsiYear: dataset.currentShamsiYear,
      nowMs: dataset.nowMs,
    });
  }, [dataset, currentFilters]);

  const carouselItems = useMemo<readonly CarCarouselItem[]>(() => {
    if (outcome === null || dataset.status !== "ready") return [];
    return outcome.results.map((car) => ({
      car,
      matchReason: buildMatchReason(
        car,
        currentFilters,
        dataset.currentShamsiYear,
      ),
    }));
  }, [outcome, dataset, currentFilters]);

  return {
    status: dataset.status,
    filters: currentFilters,
    originalFilters,
    outcome,
    carouselItems,
    removeChip: (chipId) =>
      commitFilters(removeFilterChip(currentFilters, chipId)),
    restoreFilters: () => commitFilters(originalFilters),
    replaceFilters: commitFilters,
    clearAllFilters: () => commitFilters({}),
    retryLoad,
  };
}
