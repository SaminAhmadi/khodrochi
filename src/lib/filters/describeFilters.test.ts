import { describe, expect, it } from "vitest";
import {
  formatBrandDisplayLabel,
  formatCityDisplayLabel,
  formatModelDisplayLabel,
} from "./carSynonyms";
import type { Car } from "../schemas/car.schema";
import {
  buildMatchReason,
  describeFilterChips,
  hasFiltersChanged,
  removeFilterChip,
  removeFilterChips,
} from "./describeFilters";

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
    brand: "ام‌وی‌ام",
    model: "X22 پرو",
    trim: "اکسلنت",
    year: 1403,
    mileageKm: 22_000,
    priceToman: 3_540_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: { ...CLEAN_PANELS },
    postedAt: "2026-12-18T12:00:00.000Z",
    ...overrides,
  };
}

describe("Persian UI display canonicalization (AGENTS.md §5)", () => {
  it("translates English/alias brand, city, and model inputs into clean Persian UI copy", () => {
    const chips = describeFilterChips({
      brand: "MVM",
      model: "X22 Pro",
      city: "Tehran",
    });
    expect(chips.map((c) => c.label)).toEqual([
      "ام‌وی‌ام",
      "X22 پرو",
      "تهران",
    ]);

    expect(
      describeFilterChips({
        brand: "IKCO",
        model: "Tara automatic",
        city: "Esfahan",
      }).map((c) => c.label),
    ).toEqual(["ایران‌خودرو", "تارا اتوماتیک", "اصفهان"]);

    expect(formatModelDisplayLabel("Dena+ Turbo")).toBe("دنا پلاس توربو");
    expect(formatModelDisplayLabel("Arrizo 5")).toBe("آریزو ۵");
    expect(formatModelDisplayLabel("سمند lx")).toBe("سمند LX");
    expect(formatModelDisplayLabel("207i پاناروما")).toBe("۲۰۷ پانوراما");
    expect(formatModelDisplayLabel("تارا دنده‌ای")).toBe("تارا دنده‌ای");

    // Unknown brands/cities/punctuation-only strings fall back cleanly with Persian digits.
    expect(formatBrandDisplayLabel("رنو 5")).toBe("رنو ۵");
    expect(formatCityDisplayLabel("رشت")).toBe("رشت");
    expect(formatModelDisplayLabel("---")).toBe("---");
  });
});

describe("describeFilterChips", () => {
  it("formats landing search filters into prototype-matching Persian chips", () => {
    const chips = describeFilterChips({
      city: "تهران",
      gearbox: "automatic",
      bodyCondition: "clean",
      maxPriceToman: 4_000_000_000,
    });

    expect(chips).toEqual([
      { id: "city", keys: ["city"], icon: "city", label: "تهران" },
      { id: "gearbox", keys: ["gearbox"], icon: "gearbox", label: "اتومات" },
      {
        id: "bodyCondition",
        keys: ["bodyCondition"],
        icon: "body",
        label: "بی‌رنگ",
      },
      {
        id: "price",
        keys: ["minPriceToman", "maxPriceToman"],
        icon: "price",
        label: "تا ۴ میلیارد",
      },
    ]);
  });

  it("handles brand, model digits vs Latin badges, manual, minor_paint, price/year variants, and zero/nonzero mileage", () => {
    const fullChips = describeFilterChips({
      brand: "ایران‌خودرو",
      model: "پژو 207",
      gearbox: "manual",
      bodyCondition: "minor_paint",
      minPriceToman: 2_000_000_000,
      maxPriceToman: 3_200_000_000,
      minYear: 1400,
      maxYear: 1403,
      maxMileageKm: 50_000,
    });

    expect(fullChips.map((c) => c.label)).toEqual([
      "ایران‌خودرو",
      "پژو ۲۰۷",
      "دنده‌ای",
      "حداکثر ۲ لکه رنگ",
      "از ۲ میلیارد تا ۳٫۲ میلیارد",
      "مدل ۱۴۰۰ تا ۱۴۰۳",
      "تا ۵۰ هزار کیلومتر",
    ]);

    const singleBoundChips = describeFilterChips({
      model: "X22 پرو",
      bodyCondition: "any",
      minPriceToman: 3_500_000_000,
      maxPriceToman: 3_500_000_000,
      minYear: 1402,
      maxYear: 1402,
      maxMileageKm: 0,
    });
    expect(singleBoundChips.map((c) => c.label)).toEqual([
      "X22 پرو",
      "حدود ۳٫۵ میلیارد",
      "مدل ۱۴۰۲",
      "صفر کیلومتر",
    ]);

    expect(
      describeFilterChips({
        minPriceToman: 1_500_000_000,
        minYear: 1401,
      }).map((c) => c.label),
    ).toEqual(["از ۱٫۵ میلیارد", "از مدل ۱۴۰۱"]);

    expect(describeFilterChips({ maxYear: 1399 }).map((c) => c.label)).toEqual([
      "تا مدل ۱۳۹۹",
    ]);

    expect(
      describeFilterChips({ brand: "  ", model: "  ", city: "  " }),
    ).toEqual([]);
  });
});

describe("removeFilterChip, removeFilterChips & hasFiltersChanged", () => {
  it("immutably clears single, paired, or multi-chip keys and detects semantic changes for restore (Decision 0017)", () => {
    const original = {
      city: "تهران",
      gearbox: "automatic" as const,
      minPriceToman: 2_000_000_000,
      maxPriceToman: 4_000_000_000,
      minYear: 1401,
      maxYear: 1404,
    };

    expect(hasFiltersChanged(original, { ...original })).toBe(false);
    expect(
      hasFiltersChanged(
        { ...original, city: "Tehran", bodyCondition: "any" },
        { ...original, bodyCondition: undefined },
      ),
    ).toBe(false);

    const withoutPrice = removeFilterChip(original, "price");
    expect(withoutPrice.minPriceToman).toBeUndefined();
    expect(withoutPrice.maxPriceToman).toBeUndefined();
    expect(original.maxPriceToman).toBe(4_000_000_000);
    expect(hasFiltersChanged(withoutPrice, original)).toBe(true);

    const withoutCityAndYear = removeFilterChips(withoutPrice, [
      "city",
      "year",
    ]);
    expect(withoutCityAndYear.city).toBeUndefined();
    expect(withoutCityAndYear.minYear).toBeUndefined();
    expect(withoutCityAndYear.maxYear).toBeUndefined();

    expect(hasFiltersChanged({ brand: "سایپا" }, { brand: "ایران‌خودرو" })).toBe(
      true,
    );
    expect(hasFiltersChanged({ city: "تهران" }, { city: "شیراز" })).toBe(true);
    expect(hasFiltersChanged({ model: "تارا" }, { model: "دنا" })).toBe(true);
    expect(hasFiltersChanged({}, {})).toBe(false);
  });
});

describe("buildMatchReason", () => {
  it("produces concise 1-2 clause truthful Persian reasons across body, budget, mileage, and fallback signals", () => {
    const cleanUnderBudget = makeCar({
      priceToman: 3_540_000_000,
    });
    expect(
      buildMatchReason(
        cleanUnderBudget,
        { maxPriceToman: 4_000_000_000 },
        1405,
      ),
    ).toBe("بی‌رنگ · ۴۶۰ میلیون زیر سقف بودجه");

    const minorNearBudget = makeCar({
      priceToman: 3_980_000_000,
      bodyPaint: { ...CLEAN_PANELS, fl: "painted" },
    });
    expect(
      buildMatchReason(
        minorNearBudget,
        { maxPriceToman: 4_000_000_000 },
        1405,
      ),
    ).toBe("۱ لکه رنگ جزئی · در محدوده بودجه");

    const zeroKmCar = makeCar({ year: 1405, mileageKm: 0 });
    expect(buildMatchReason(zeroKmCar, {}, 1405)).toBe("بی‌رنگ · صفر کیلومتر");

    const lowMileageCurrentYear = makeCar({ year: 1405, mileageKm: 5_000 });
    expect(buildMatchReason(lowMileageCurrentYear, {}, 1405)).toBe(
      "بی‌رنگ · کم‌کارکرد",
    );

    const lowMileageUsedCar = makeCar({ year: 1402, mileageKm: 25_000 });
    expect(buildMatchReason(lowMileageUsedCar, {}, 1405)).toBe(
      "بی‌رنگ · کم‌کارکرد",
    );

    const recentHeavyPaint = makeCar({
      year: 1404,
      mileageKm: 30_000,
      bodyPaint: { ...CLEAN_PANELS, hood: "replaced" },
    });
    expect(
      buildMatchReason(
        recentHeavyPaint,
        { gearbox: "automatic", city: "تهران" },
        1405,
      ),
    ).toBe("مدل ۱۴۰۴ · اتومات");

    const manualCityFallback = makeCar({
      year: 1399,
      mileageKm: 130_000,
      gearbox: "manual",
      city: "شیراز",
      bodyPaint: { ...CLEAN_PANELS, hood: "replaced" },
    });
    expect(
      buildMatchReason(
        manualCityFallback,
        { gearbox: "manual", city: "شیراز" },
        1405,
      ),
    ).toBe("دنده‌ای · شیراز");

    const bareOlderHeavyCar = makeCar({
      year: 1396,
      mileageKm: 220_000,
      bodyPaint: { ...CLEAN_PANELS, hood: "replaced" },
    });
    expect(buildMatchReason(bareOlderHeavyCar, {}, 1405)).toBe("مدل ۱۳۹۶");
  });
});
