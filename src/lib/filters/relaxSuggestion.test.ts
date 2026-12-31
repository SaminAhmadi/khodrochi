import { describe, expect, it } from "vitest";
import rawDataset from "@/data/cars.json";
import { formatPrice } from "../price/formatPrice";
import { carSchema, type Car } from "../schemas/car.schema";
import { applyFilters } from "./applyFilters";
import { suggestFilterRelaxation } from "./relaxSuggestion";

const DATASET_CARS: readonly Car[] = rawDataset.map((row) =>
  carSchema.parse(row),
);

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

function makeCar(overrides: Partial<Car> = {}): Car {
  return {
    id: "car-1",
    source: "divar",
    brand: "ایران‌خودرو",
    model: "تارا",
    trim: "اتوماتیک",
    year: 1403,
    mileageKm: 35_000,
    priceToman: 4_100_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: { ...CLEAN_PANELS, fl: "painted" },
    postedAt: "2026-12-18T12:00:00.000Z",
    ...overrides,
  };
}

describe("suggestFilterRelaxation", () => {
  it("reports the exact cheapest matching price when relaxing maxPriceToman unlocks the requested car (FR-25)", () => {
    const filters = {
      model: "تیگو ۷",
      city: "تهران",
      maxPriceToman: 2_000_000_000,
    };

    const suggestion = suggestFilterRelaxation(DATASET_CARS, filters);
    expect(suggestion).not.toBeNull();
    expect(suggestion?.chips.map((c) => c.id)).toEqual(["price"]);

    const unlocked = applyFilters(DATASET_CARS, suggestion?.nextFilters ?? {});
    const expectedMin = Math.min(...unlocked.map((c) => c.priceToman));

    expect(suggestion?.unlockedCount).toBe(unlocked.length);
    expect(suggestion?.cheapestPriceToman).toBe(expectedMin);
    expect(suggestion?.message).toContain(
      `ارزان‌ترین گزینه با بقیه شرط‌هات ${formatPrice(expectedMin)} است`,
    );
    expect(suggestion?.actionLabel).toBe("برداشتن فیلتر تا ۲ میلیارد");
  });

  it("uses standard single-chip copy when relaxing a lower price floor (minPriceToman without maxPriceToman)", () => {
    const cars: readonly Car[] = [
      makeCar({ id: "c1", priceToman: 1_500_000_000 }),
      makeCar({ id: "c2", priceToman: 1_800_000_000 }),
    ];

    const suggestion = suggestFilterRelaxation(cars, {
      model: "تارا",
      minPriceToman: 5_000_000_000,
    });

    expect(suggestion?.chips.map((c) => c.id)).toEqual(["price"]);
    expect(suggestion?.cheapestPriceToman).toBeUndefined();
    expect(suggestion?.message).toBe(
      "با برداشتن فیلتر «از ۵ میلیارد»، ۲ آگهی پیدا می‌شه.",
    );
  });

  it("breaks ties in buyer-friendly order (preferring bodyCondition over city when counts match)", () => {
    const cars: readonly Car[] = [
      makeCar({
        id: "painted-tehran-1",
        city: "تهران",
        bodyPaint: { ...CLEAN_PANELS, fl: "painted" },
      }),
      makeCar({
        id: "painted-tehran-2",
        city: "تهران",
        bodyPaint: { ...CLEAN_PANELS, rr: "painted" },
      }),
      makeCar({
        id: "clean-shiraz-1",
        city: "شیراز",
        bodyPaint: { ...CLEAN_PANELS },
      }),
      makeCar({
        id: "clean-shiraz-2",
        city: "شیراز",
        bodyPaint: { ...CLEAN_PANELS },
      }),
    ];

    const suggestion = suggestFilterRelaxation(cars, {
      model: "تارا",
      city: "تهران",
      bodyCondition: "clean",
    });

    expect(suggestion?.chips.map((c) => c.id)).toEqual(["bodyCondition"]);
    expect(suggestion?.unlockedCount).toBe(2);
    expect(suggestion?.message).toBe(
      "با برداشتن فیلتر «بی‌رنگ»، ۲ آگهی پیدا می‌شه.",
    );
  });

  it("suggests a pair of constraint chips (preserving model!) when no single constraint unlocks matches", () => {
    // Pride 131 has 0 automatic listings AND 0 listings <= 100M Toman, so dropping any single
    // constraint still yields 0, while dropping the pair (`price` + `gearbox`) unlocks all Pride 131s!
    const suggestion = suggestFilterRelaxation(DATASET_CARS, {
      model: "پراید ۱۳۱",
      gearbox: "automatic",
      maxPriceToman: 100_000_000,
    });

    expect(suggestion).not.toBeNull();
    expect(suggestion?.chips.map((c) => c.id)).toEqual(["price", "gearbox"]);
    expect(suggestion?.nextFilters.model).toBe("پراید ۱۳۱");
    expect(suggestion?.cheapestPriceToman).toBeGreaterThan(100_000_000);
    expect(suggestion?.message).toContain(
      "با برداشتن فیلترهای «تا ۱۰۰ میلیون» و «اتومات»",
    );
    expect(suggestion?.message).toContain("ارزان‌ترین گزینه");
    expect(suggestion?.actionLabel).toBe(
      "برداشتن «تا ۱۰۰ میلیون» و «اتومات»",
    );

    // Pair relaxation without maxPriceToman omits the cheapest-price parenthetical.
    const pairNoPriceCars: readonly Car[] = [
      makeCar({
        id: "tara-tehran-painted",
        city: "تهران",
        bodyPaint: { ...CLEAN_PANELS, fl: "painted" },
      }),
    ];
    const pairNoPrice = suggestFilterRelaxation(pairNoPriceCars, {
      model: "تارا",
      city: "قم",
      bodyCondition: "clean",
    });
    expect(pairNoPrice?.chips.map((c) => c.id)).toEqual([
      "bodyCondition",
      "city",
    ]);
    expect(pairNoPrice?.cheapestPriceToman).toBeUndefined();
    expect(pairNoPrice?.message).toBe(
      "با برداشتن فیلترهای «بی‌رنگ» و «قم»، ۱ آگهی پیدا می‌شه.",
    );
  });

  it("falls back to relaxing model/brand (single or pair) when the requested model does not exist", () => {
    const singleIdentity = suggestFilterRelaxation(DATASET_CARS, {
      model: "کمری",
      city: "تهران",
    });
    expect(singleIdentity?.chips.map((c) => c.id)).toEqual(["model"]);
    expect(singleIdentity?.unlockedCount).toBeGreaterThan(0);
    expect(singleIdentity?.actionLabel).toBe("برداشتن فیلتر کمری");

    // Both `کمری` AND `maxPriceToman: 100M` block results individually -> Tier 4 pair (`price` + `model`).
    const identityPlusPrice = suggestFilterRelaxation(DATASET_CARS, {
      model: "کمری",
      maxPriceToman: 100_000_000,
    });
    expect(identityPlusPrice?.chips.map((c) => c.id)).toEqual([
      "price",
      "model",
    ]);
    expect(identityPlusPrice?.unlockedCount).toBe(DATASET_CARS.length);
  });

  it("returns null when cars is empty, no chips are active, matches already exist, or 3+ filters conflict", () => {
    expect(
      suggestFilterRelaxation([], { city: "تهران", bodyCondition: "clean" }),
    ).toBeNull();
    expect(suggestFilterRelaxation(DATASET_CARS, {})).toBeNull();
    expect(
      suggestFilterRelaxation(DATASET_CARS, {
        city: "تهران",
        gearbox: "automatic",
      }),
    ).toBeNull();

    // 3 mutually impossible filters (`کمری` absent + `100M` below all cars + `minYear: 1410` above all cars).
    expect(
      suggestFilterRelaxation(DATASET_CARS, {
        model: "کمری",
        maxPriceToman: 100_000_000,
        minYear: 1410,
      }),
    ).toBeNull();
  });
});
