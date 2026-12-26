import { toPersianDigits } from "../format/persian";
import { formatPrice } from "../price/formatPrice";
import type { Car } from "../schemas/car.schema";
import { applyFilters, type SearchFilterCriteria } from "./applyFilters";
import {
  describeFilterChips,
  removeFilterChips,
  type FilterChipId,
  type FilterChipModel,
} from "./describeFilters";

const IDENTITY_CHIPS: ReadonlySet<FilterChipId> = new Set(["model", "brand"]);

/**
 * Buyer-friendly relaxation priority when candidate sets in the same tier
 * unlock the exact same number of listings: drop secondary constraints
 * (paint, mileage, year, city, price, gearbox) before vehicle identity (`brand`, `model`).
 */
const RELAX_PRIORITY: Readonly<Record<FilterChipId, number>> = {
  bodyCondition: 1,
  maxMileageKm: 2,
  year: 3,
  city: 4,
  price: 5,
  gearbox: 6,
  brand: 7,
  model: 8,
};

export type RelaxSuggestion = {
  readonly chips: readonly FilterChipModel[];
  readonly unlockedCount: number;
  readonly nextFilters: SearchFilterCriteria;
  readonly cheapestPriceToman?: number;
  readonly message: string;
  readonly actionLabel: string;
};

type CandidateMatch = {
  readonly chips: readonly FilterChipModel[];
  readonly unlockedCars: readonly Car[];
  readonly nextFilters: SearchFilterCriteria;
  readonly priorityScore: number;
};

function computePriorityScore(chips: readonly FilterChipModel[]): number {
  let sum = 0;
  for (const chip of chips) {
    sum += RELAX_PRIORITY[chip.id];
  }
  return sum;
}

function buildChipPairs(
  chips: readonly FilterChipModel[],
): FilterChipModel[][] {
  const pairs: FilterChipModel[][] = [];
  for (let i = 0; i < chips.length; i += 1) {
    for (let j = i + 1; j < chips.length; j += 1) {
      const ordered = [chips[i], chips[j]].sort(
        (a, b) => RELAX_PRIORITY[a.id] - RELAX_PRIORITY[b.id],
      );
      pairs.push(ordered);
    }
  }
  return pairs;
}

function findBestCandidate(
  cars: readonly Car[],
  filters: SearchFilterCriteria,
  chipGroups: readonly (readonly FilterChipModel[])[],
): CandidateMatch | null {
  let best: CandidateMatch | null = null;

  for (const group of chipGroups) {
    const nextFilters = removeFilterChips(
      filters,
      group.map((chip) => chip.id),
    );
    const unlockedCars = applyFilters(cars, nextFilters);
    if (unlockedCars.length === 0) continue;

    const priorityScore = computePriorityScore(group);
    const isBetterCount =
      best === null || unlockedCars.length > best.unlockedCars.length;
    const isTieWithHigherPriority =
      best !== null &&
      unlockedCars.length === best.unlockedCars.length &&
      priorityScore < best.priorityScore;

    if (isBetterCount || isTieWithHigherPriority) {
      best = { chips: group, unlockedCars, nextFilters, priorityScore };
    }
  }

  return best;
}

function findCheapestPriceToman(cars: readonly Car[]): number {
  let min = cars[0].priceToman;
  for (let i = 1; i < cars.length; i += 1) {
    if (cars[i].priceToman < min) {
      min = cars[i].priceToman;
    }
  }
  return min;
}

function formatRelaxationCopy(
  best: CandidateMatch,
  filters: SearchFilterCriteria,
): RelaxSuggestion {
  const unlockedCount = best.unlockedCars.length;
  const countPersian = toPersianDigits(unlockedCount);
  const relaxesPriceCeiling =
    filters.maxPriceToman !== undefined &&
    best.chips.some((chip) => chip.id === "price");
  const cheapestPriceToman = relaxesPriceCeiling
    ? findCheapestPriceToman(best.unlockedCars)
    : undefined;

  if (best.chips.length === 1) {
    const chip = best.chips[0];
    if (chip.id === "price" && cheapestPriceToman !== undefined) {
      return {
        chips: best.chips,
        unlockedCount,
        nextFilters: best.nextFilters,
        cheapestPriceToman,
        message: `ارزان‌ترین گزینه با بقیه شرط‌هات ${formatPrice(cheapestPriceToman)} است (${countPersian} آگهی).`,
        actionLabel: `برداشتن فیلتر ${chip.label}`,
      };
    }

    return {
      chips: best.chips,
      unlockedCount,
      nextFilters: best.nextFilters,
      message: `با برداشتن فیلتر «${chip.label}»، ${countPersian} آگهی پیدا می‌شه.`,
      actionLabel: `برداشتن فیلتر ${chip.label}`,
    };
  }

  const [first, second] = best.chips;
  const priceNote =
    cheapestPriceToman !== undefined
      ? ` (ارزان‌ترین گزینه ${formatPrice(cheapestPriceToman)} است)`
      : "";

  return {
    chips: best.chips,
    unlockedCount,
    nextFilters: best.nextFilters,
    ...(cheapestPriceToman !== undefined ? { cheapestPriceToman } : {}),
    message: `با برداشتن فیلترهای «${first.label}» و «${second.label}»، ${countPersian} آگهی پیدا می‌شه${priceNote}.`,
    actionLabel: `برداشتن «${first.label}» و «${second.label}»`,
  };
}

/**
 * Finds the most helpful filter relaxation when a search returns 0 results (PRD FR-25):
 * 1. Single constraint chip (`bodyCondition`, `maxMileageKm`, `year`, `city`, `price`, `gearbox`)
 * 2. Pair of constraint chips (still keeping `brand` / `model` intact!)
 * 3. Single identity chip (`brand`, `model`)
 * 4. Any pair across all active chips.
 * When relaxing a `maxPriceToman` budget ceiling, reports the exact cheapest matching price.
 */
export function suggestFilterRelaxation(
  cars: readonly Car[],
  filters: SearchFilterCriteria,
): RelaxSuggestion | null {
  if (cars.length === 0) return null;

  const activeChips = describeFilterChips(filters);
  if (activeChips.length === 0) return null;

  if (applyFilters(cars, filters).length > 0) {
    return null;
  }

  const constraintChips = activeChips.filter(
    (chip) => !IDENTITY_CHIPS.has(chip.id),
  );
  const identityChips = activeChips.filter((chip) =>
    IDENTITY_CHIPS.has(chip.id),
  );

  const best =
    findBestCandidate(
      cars,
      filters,
      constraintChips.map((chip) => [chip]),
    ) ??
    findBestCandidate(cars, filters, buildChipPairs(constraintChips)) ??
    findBestCandidate(
      cars,
      filters,
      identityChips.map((chip) => [chip]),
    ) ??
    findBestCandidate(cars, filters, buildChipPairs(activeChips));

  if (best === null) return null;

  return formatRelaxationCopy(best, filters);
}
