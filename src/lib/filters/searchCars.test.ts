import { describe, expect, it } from "vitest";
import rawDataset from "@/data/cars.json";
import { carSchema, type Car } from "../schemas/car.schema";
import { scoreRelevance } from "./relevance";
import { searchCars } from "./searchCars";

const DATASET_CARS: readonly Car[] = rawDataset.map((row) =>
  carSchema.parse(row),
);

const SEARCH_OPTIONS = {
  currentShamsiYear: 1405,
  nowMs: Date.parse("2026-12-19T12:00:00.000Z"),
} as const;

describe("searchCars", () => {
  it("filters, sorts by descending relevance, freezes results, and tallies exact per-source counts", () => {
    const filters = {
      city: "تهران",
      gearbox: "automatic" as const,
      bodyCondition: "clean" as const,
      maxPriceToman: 4_000_000_000,
    };

    const outcome = searchCars(DATASET_CARS, filters, SEARCH_OPTIONS);

    expect(Object.isFrozen(outcome.results)).toBe(true);
    expect(outcome.total).toBe(outcome.results.length);
    expect(outcome.total).toBeGreaterThanOrEqual(4);
    expect(outcome.relaxSuggestion).toBeNull();

    const countSum =
      outcome.perSourceCounts.divar +
      outcome.perSourceCounts.bama +
      outcome.perSourceCounts.sheypoor +
      outcome.perSourceCounts.khodro45;
    expect(countSum).toBe(outcome.total);

    for (let i = 1; i < outcome.results.length; i += 1) {
      const prevScore = scoreRelevance(outcome.results[i - 1], {
        ...SEARCH_OPTIONS,
        filters,
      });
      const currScore = scoreRelevance(outcome.results[i], {
        ...SEARCH_OPTIONS,
        filters,
      });
      expect(prevScore).toBeGreaterThanOrEqual(currScore);
    }

    // Real-dataset quality check: clean newer Tara automatics rank ahead of painted ones.
    const taraOutcome = searchCars(
      DATASET_CARS,
      { model: "تارا اتومات" },
      SEARCH_OPTIONS,
    );
    expect(taraOutcome.results.length).toBeGreaterThanOrEqual(3);
    expect(taraOutcome.results[0].id).toBe("car-148");
    expect(taraOutcome.results[1].id).toBe("car-053");
  });

  it("returns an empty frozen result set and zeroed platform counts when nothing matches", () => {
    const outcome = searchCars(
      DATASET_CARS,
      { model: "تیگو ۷", maxPriceToman: 600_000_000 },
      SEARCH_OPTIONS,
    );

    expect(outcome.total).toBe(0);
    expect(outcome.results).toEqual([]);
    expect(outcome.perSourceCounts).toEqual({
      divar: 0,
      bama: 0,
      sheypoor: 0,
      khodro45: 0,
    });
    expect(outcome.relaxSuggestion?.chips.map((c) => c.id)).toEqual(["price"]);
    expect(outcome.relaxSuggestion?.unlockedCount).toBeGreaterThan(0);
    expect(outcome.relaxSuggestion?.cheapestPriceToman).toBeGreaterThan(
      600_000_000,
    );
  });
});
