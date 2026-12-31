import { describe, expect, it } from "vitest";
import { carSchema, searchFiltersSchema } from "./car.schema";

const VALID_CAR = {
  id: "car-001",
  source: "divar" as const,
  brand: "پژو",
  model: "۲۰۷",
  trim: "اتومات سقف شیشه‌ای",
  year: 1401,
  mileageKm: 35000,
  priceToman: 940_000_000,
  city: "تهران",
  gearbox: "automatic" as const,
  bodyPaint: {
    hood: "original" as const,
    roof: "original" as const,
    trunk: "original" as const,
    fl: "original" as const,
    fr: "original" as const,
    rl: "original" as const,
    rr: "original" as const,
    pillars: "original" as const,
  },
  postedAt: "2026-12-14T10:00:00.000Z",
};

describe("carSchema", () => {
  it("accepts a valid Phase 1 car listing with Shamsi year and all body panels", () => {
    const result = carSchema.safeParse(VALID_CAR);
    expect(result.success).toBe(true);
  });

  it("accepts a valid khodro45 car listing", () => {
    const result = carSchema.safeParse({ ...VALID_CAR, source: "khodro45" });
    expect(result.success).toBe(true);
  });

  it("rejects Gregorian years outside the Shamsi range", () => {
    const result = carSchema.safeParse({ ...VALID_CAR, year: 2024 });
    expect(result.success).toBe(false);
  });

  it("rejects negative mileage or non-positive prices", () => {
    expect(carSchema.safeParse({ ...VALID_CAR, mileageKm: -1 }).success).toBe(
      false,
    );
    expect(carSchema.safeParse({ ...VALID_CAR, priceToman: 0 }).success).toBe(
      false,
    );
  });
});

describe("searchFiltersSchema", () => {
  it("normalizes LLM null fields to undefined", () => {
    const result = searchFiltersSchema.parse({
      brand: "پژو",
      model: null,
      gearbox: "automatic",
      city: "تهران",
      maxPriceToman: 1_000_000_000,
      minYear: null,
      bodyCondition: "clean",
    });

    expect(result).toEqual({
      brand: "پژو",
      model: undefined,
      minYear: undefined,
      maxYear: undefined,
      minPriceToman: undefined,
      maxPriceToman: 1_000_000_000,
      maxMileageKm: undefined,
      gearbox: "automatic",
      city: "تهران",
      bodyCondition: "clean",
    });
  });

  it("rejects inverted year or price ranges", () => {
    expect(
      searchFiltersSchema.safeParse({ minYear: 1402, maxYear: 1399 }).success,
    ).toBe(false);
    expect(
      searchFiltersSchema.safeParse({
        minPriceToman: 1_200_000_000,
        maxPriceToman: 800_000_000,
      }).success,
    ).toBe(false);
  });
});
