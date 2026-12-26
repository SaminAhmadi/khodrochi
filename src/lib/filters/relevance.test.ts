import { describe, expect, it } from "vitest";
import type { Car } from "../schemas/car.schema";
import {
  RELEVANCE_CONFIG,
  scoreRelevance,
  sortByRelevance,
  type RelevanceContext,
} from "./relevance";

const CLEAN_PANELS: Car["bodyPaint"] = {
  hood: "original",
  roof: "original",
  trunk: "original",
  fl: "original",
  fr: "original",
  rl: "original",
  rr: "original",
  pillars: "original",
};

const ANCHOR_MS = Date.parse("2026-12-19T12:00:00.000Z");

const BASE_CONTEXT: RelevanceContext = {
  currentShamsiYear: 1405,
  nowMs: ANCHOR_MS,
};

function makeCar(overrides: Partial<Car> = {}): Car {
  return {
    id: "car-a",
    source: "divar",
    brand: "ایران‌خودرو",
    model: "تارا",
    trim: "اتوماتیک",
    year: 1403,
    mileageKm: 40_000,
    priceToman: 3_800_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: { ...CLEAN_PANELS },
    postedAt: "2026-12-18T12:00:00.000Z",
    ...overrides,
  };
}

describe("scoreRelevance", () => {
  it("returns integer 0-100 scores and ranks cleaner body condition higher than fresher painted listings", () => {
    const cleanOlderPost = makeCar({
      id: "clean-older-post",
      year: 1405,
      mileageKm: 11_000,
      postedAt: "2026-11-20T12:00:00.000Z",
    });
    const paintedNewerPost = makeCar({
      id: "painted-newer-post",
      year: 1402,
      mileageKm: 57_000,
      bodyPaint: { ...CLEAN_PANELS, fl: "painted" },
      postedAt: "2026-12-18T12:00:00.000Z",
    });
    const structural = makeCar({
      id: "structural",
      bodyPaint: { ...CLEAN_PANELS, roof: "replaced" },
    });
    const heavyClamped = makeCar({
      id: "heavy",
      bodyPaint: {
        ...CLEAN_PANELS,
        hood: "replaced",
        roof: "replaced",
        trunk: "replaced",
      },
    });

    const cleanScore = scoreRelevance(cleanOlderPost, BASE_CONTEXT);
    const paintedScore = scoreRelevance(paintedNewerPost, BASE_CONTEXT);
    const structuralScore = scoreRelevance(structural, BASE_CONTEXT);
    const heavyScore = scoreRelevance(heavyClamped, BASE_CONTEXT);

    expect(Number.isInteger(cleanScore)).toBe(true);
    expect(cleanScore).toBeGreaterThan(paintedScore);
    expect(paintedScore).toBeGreaterThan(structuralScore);
    expect(structuralScore).toBeGreaterThan(heavyScore);
  });

  it("ranks lower age-adjusted mileage higher and handles current-year (age 0) cars cleanly", () => {
    const lowMileage = makeCar({ id: "low-km", year: 1403, mileageKm: 18_000 });
    const avgMileage = makeCar({ id: "avg-km", year: 1403, mileageKm: 40_000 });
    const extremeMileage = makeCar({
      id: "high-km",
      year: 1403,
      mileageKm: 120_000,
    });
    const brandNewZeroKm = makeCar({
      id: "zero-km-1405",
      year: 1405,
      mileageKm: 0,
    });
    const currentYearDriven = makeCar({
      id: "driven-1405",
      year: 1405,
      mileageKm: 10_000,
    });

    expect(scoreRelevance(lowMileage, BASE_CONTEXT)).toBeGreaterThan(
      scoreRelevance(avgMileage, BASE_CONTEXT),
    );
    expect(scoreRelevance(avgMileage, BASE_CONTEXT)).toBeGreaterThan(
      scoreRelevance(extremeMileage, BASE_CONTEXT),
    );
    expect(scoreRelevance(brandNewZeroKm, BASE_CONTEXT)).toBeGreaterThan(
      scoreRelevance(currentYearDriven, BASE_CONTEXT),
    );
  });

  it("quantizes recency to whole days and handles old, future, or malformed timestamps safely", () => {
    const todayMorning = makeCar({ postedAt: "2026-12-19T08:00:00.000Z" });
    const todayNoon = makeCar({ postedAt: "2026-12-19T11:30:00.000Z" });
    const tenDaysOld = makeCar({ postedAt: "2026-12-09T12:00:00.000Z" });
    const stale = makeCar({ postedAt: "2026-10-01T12:00:00.000Z" });
    const invalidDate = makeCar({ postedAt: "invalid-iso" });

    // Same whole day -> equal relevance score so M4 dealScore or postedAt tie-breaks apply.
    expect(scoreRelevance(todayMorning, BASE_CONTEXT)).toBe(
      scoreRelevance(todayNoon, BASE_CONTEXT),
    );
    expect(scoreRelevance(todayNoon, BASE_CONTEXT)).toBeGreaterThan(
      scoreRelevance(tenDaysOld, BASE_CONTEXT),
    );
    expect(scoreRelevance(tenDaysOld, BASE_CONTEXT)).toBeGreaterThan(
      scoreRelevance(stale, BASE_CONTEXT),
    );
    expect(scoreRelevance(stale, BASE_CONTEXT)).toBe(
      scoreRelevance(invalidDate, BASE_CONTEXT),
    );
  });

  it("rewards listings closer to (but within) maxPriceToman and guards zero total weight", () => {
    const budgetContext: RelevanceContext = {
      ...BASE_CONTEXT,
      filters: { maxPriceToman: 4_000_000_000 },
      config: RELEVANCE_CONFIG,
    };

    const nearCeiling = makeCar({ priceToman: 3_900_000_000 });
    const midBudget = makeCar({ priceToman: 2_800_000_000 });
    const farBelowFloor = makeCar({ priceToman: 1_200_000_000 });
    const overCeiling = makeCar({ priceToman: 4_500_000_000 });

    expect(scoreRelevance(nearCeiling, budgetContext)).toBeGreaterThan(
      scoreRelevance(midBudget, budgetContext),
    );
    expect(scoreRelevance(midBudget, budgetContext)).toBeGreaterThan(
      scoreRelevance(farBelowFloor, budgetContext),
    );
    expect(scoreRelevance(overCeiling, budgetContext)).toBe(
      scoreRelevance(farBelowFloor, budgetContext),
    );

    const zeroWeightContext: RelevanceContext = {
      ...BASE_CONTEXT,
      config: {
        ...RELEVANCE_CONFIG,
        weights: { body: 0, mileage: 0, recency: 0, budgetFit: 0 },
      },
    };
    expect(scoreRelevance(nearCeiling, zeroWeightContext)).toBe(0);
  });
});

describe("sortByRelevance", () => {
  it("orders deterministically with same-day postedAt and M4 secondaryScore tie-breaks", () => {
    const sameDayEarlierB = makeCar({
      id: "car-b",
      postedAt: "2026-12-18T10:00:00.000Z",
    });
    const sameDayEarlierA = makeCar({
      id: "car-a",
      postedAt: "2026-12-18T10:00:00.000Z",
    });
    const sameDayNewer = makeCar({
      id: "car-c",
      postedAt: "2026-12-18T11:30:00.000Z",
    });
    const worseBody = makeCar({
      id: "car-d",
      bodyPaint: { ...CLEAN_PANELS, hood: "replaced" },
    });
    const invalidPostedTie = makeCar({
      id: "car-invalid",
      postedAt: "not-a-date",
      bodyPaint: { ...CLEAN_PANELS, hood: "replaced" },
    });

    const input: readonly Car[] = [
      worseBody,
      invalidPostedTie,
      sameDayEarlierB,
      sameDayEarlierA,
      sameDayNewer,
    ];
    const snapshot = [...input];

    const sorted = sortByRelevance(input, BASE_CONTEXT);
    expect(input).toEqual(snapshot);
    // car-a, car-b, car-c share the same integer relevance; car-c wins via newer postedAt,
    // then car-a beats car-b via ascending id tie-break.
    expect(sorted.map((c) => c.id)).toEqual([
      "car-c",
      "car-a",
      "car-b",
      "car-d",
      "car-invalid",
    ]);

    // M4 dealScore (`secondaryScore`) overrides same-day postedAt when relevance ties.
    const dealScores: Record<string, number> = {
      "car-a": 62,
      "car-b": 91,
      "car-c": 70,
    };
    const withSecondary = sortByRelevance(
      [sameDayEarlierA, sameDayEarlierB, sameDayNewer],
      BASE_CONTEXT,
      (car) => dealScores[car.id] ?? 50,
    );
    expect(withSecondary.map((c) => c.id)).toEqual([
      "car-b",
      "car-c",
      "car-a",
    ]);

    // Equal secondaryScore falls through to postedAt desc, then id asc.
    const equalSecondary = sortByRelevance(
      [sameDayEarlierB, sameDayEarlierA, sameDayNewer],
      BASE_CONTEXT,
      () => 75,
    );
    expect(equalSecondary.map((c) => c.id)).toEqual([
      "car-c",
      "car-a",
      "car-b",
    ]);
  });
});
