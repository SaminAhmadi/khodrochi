import { describe, expect, it } from "vitest";
import rawDataset from "@/data/cars.json";
import {
  carSchema,
  searchFiltersSchema,
  type Car,
} from "../schemas/car.schema";
import {
  applyFilters,
  countBySource,
  matchesBodyCondition,
  matchesFilters,
  summarizeBodyPaint,
  type BodyPaintInput,
} from "./applyFilters";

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
    id: "test-1",
    source: "divar",
    brand: "ایران‌خودرو",
    model: "پژو ۲۰۷",
    trim: "اتوماتیک پانوراما",
    year: 1403,
    mileageKm: 28_000,
    priceToman: 3_950_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: { ...CLEAN_PANELS },
    postedAt: "2026-12-18T10:00:00.000Z",
    ...overrides,
  };
}

const DATASET_CARS: readonly Car[] = rawDataset.map((row) =>
  carSchema.parse(row),
);

describe("summarizeBodyPaint & matchesBodyCondition", () => {
  it("treats all-original panels (including omitted keys) as clean and minor_paint", () => {
    const partialClean: BodyPaintInput = { hood: "original" };
    expect(summarizeBodyPaint(partialClean)).toEqual({
      paintedCount: 0,
      replacedCount: 0,
      hasStructuralDamage: false,
    });
    expect(matchesBodyCondition(partialClean, "clean")).toBe(true);
    expect(matchesBodyCondition(partialClean, "minor_paint")).toBe(true);
    expect(matchesBodyCondition(partialClean, "any")).toBe(true);
    expect(matchesBodyCondition(partialClean, undefined)).toBe(true);
  });

  it("accepts 1-2 non-structural painted panels for minor_paint but rejects for clean", () => {
    const twoPainted: Car["bodyPaint"] = {
      ...CLEAN_PANELS,
      fl: "painted",
      rr: "painted",
    };
    expect(summarizeBodyPaint(twoPainted)).toEqual({
      paintedCount: 2,
      replacedCount: 0,
      hasStructuralDamage: false,
    });
    expect(matchesBodyCondition(twoPainted, "clean")).toBe(false);
    expect(matchesBodyCondition(twoPainted, "minor_paint")).toBe(true);
  });

  it("rejects > 2 painted panels, any replaced panel, or structural roof/pillars damage for minor_paint", () => {
    const threePainted: Car["bodyPaint"] = {
      ...CLEAN_PANELS,
      hood: "painted",
      fl: "painted",
      rr: "painted",
    };
    const oneReplaced: Car["bodyPaint"] = {
      ...CLEAN_PANELS,
      hood: "replaced",
    };
    const paintedRoof: Car["bodyPaint"] = {
      ...CLEAN_PANELS,
      roof: "painted",
    };
    const paintedPillars: Car["bodyPaint"] = {
      ...CLEAN_PANELS,
      pillars: "painted",
    };

    expect(matchesBodyCondition(threePainted, "minor_paint")).toBe(false);
    expect(matchesBodyCondition(oneReplaced, "minor_paint")).toBe(false);
    expect(matchesBodyCondition(paintedRoof, "minor_paint")).toBe(false);
    expect(matchesBodyCondition(paintedPillars, "minor_paint")).toBe(false);
    expect(matchesBodyCondition(oneReplaced, "any")).toBe(true);
  });
});

describe("matchesFilters & applyFilters", () => {
  const sampleCars: readonly Car[] = [
    makeCar({ id: "peugeot-207-auto" }),
    makeCar({
      id: "peugeot-206-manual",
      source: "bama",
      model: "پژو ۲۰۶ تیپ ۲",
      trim: "ساده",
      year: 1399,
      mileageKm: 92_000,
      priceToman: 1_850_000_000,
      city: "شیراز",
      gearbox: "manual",
    }),
    makeCar({
      id: "dena-plus",
      source: "sheypoor",
      model: "دنا پلاس",
      trim: "توربو اتوماتیک",
      year: 1402,
      mileageKm: 41_000,
      priceToman: 4_100_000_000,
      city: "تهران",
      gearbox: "automatic",
      bodyPaint: { ...CLEAN_PANELS, fl: "painted" },
    }),
    makeCar({
      id: "tara-auto",
      source: "divar",
      model: "تارا",
      trim: "اتوماتیک ارتقایافته",
      year: 1404,
      mileageKm: 15_000,
      priceToman: 4_250_000_000,
      city: "تهران",
      gearbox: "automatic",
    }),
    makeCar({
      id: "tara-manual",
      source: "bama",
      model: "تارا",
      trim: "دنده‌ای",
      year: 1403,
      mileageKm: 31_000,
      priceToman: 3_050_000_000,
      city: "کرج",
      gearbox: "manual",
    }),
    makeCar({
      id: "samand-lx",
      source: "sheypoor",
      model: "سمند LX",
      trim: undefined,
      year: 1398,
      mileageKm: 120_000,
      priceToman: 1_280_000_000,
      city: "اصفهان",
      gearbox: "manual",
    }),
    makeCar({
      id: "quick-auto",
      source: "khodro45",
      brand: "سایپا",
      model: "کوییک",
      trim: "اتوماتیک پلاس",
      year: 1401,
      mileageKm: 55_000,
      priceToman: 1_950_000_000,
      city: "کرج",
      gearbox: "automatic",
    }),
    makeCar({
      id: "tiba-2",
      source: "divar",
      brand: "سایپا",
      model: "تیبا ۲",
      trim: "پلاس",
      year: 1400,
      mileageKm: 75_000,
      priceToman: 1_250_000_000,
      city: "مشهد",
      gearbox: "manual",
    }),
    makeCar({
      id: "mvm-x22",
      source: "bama",
      brand: "ام‌وی‌ام",
      model: "X22 پرو",
      trim: "اکسلنت",
      year: 1403,
      mileageKm: 18_000,
      priceToman: 3_480_000_000,
      city: "تهران",
      gearbox: "automatic",
    }),
    makeCar({
      id: "fownix-arrizo5",
      source: "sheypoor",
      brand: "فونیکس",
      model: "آریزو ۵",
      trim: "توربو اکسلنت",
      year: 1402,
      mileageKm: 34_000,
      priceToman: 4_050_000_000,
      city: "اصفهان",
      gearbox: "automatic",
      bodyPaint: { ...CLEAN_PANELS, hood: "replaced" },
    }),
    makeCar({
      id: "haima-s7",
      source: "khodro45",
      brand: "هایما",
      model: "S7",
      trim: "توربو",
      year: 1402,
      mileageKm: 44_000,
      priceToman: 4_480_000_000,
      city: "تهران",
      gearbox: "automatic",
    }),
    makeCar({
      id: "hyundai-elantra",
      source: "divar",
      brand: "هیوندای",
      model: "النترا",
      trim: "فول شرکتی",
      year: 1395,
      mileageKm: 165_000,
      priceToman: 3_520_000_000,
      city: "تهران",
      gearbox: "automatic",
    }),
  ];

  it("returns all listings when no filters are active (including blank strings)", () => {
    expect(applyFilters(sampleCars, {})).toHaveLength(sampleCars.length);
    expect(
      matchesFilters(sampleCars[0], { brand: "  ", model: "  ", city: "  " }),
    ).toBe(true);
  });

  it("matches brands across ZWNJ/no-space spellings, Latin aliases, and Peugeot sub-brand", () => {
    expect(
      applyFilters(sampleCars, { brand: "ایرانخودرو" }).map((c) => c.id),
    ).toEqual([
      "peugeot-207-auto",
      "peugeot-206-manual",
      "dena-plus",
      "tara-auto",
      "tara-manual",
      "samand-lx",
    ]);
    expect(applyFilters(sampleCars, { brand: "IKCO" })).toHaveLength(6);
    expect(applyFilters(sampleCars, { brand: "MVM" }).map((c) => c.id)).toEqual(
      ["mvm-x22"],
    );
    expect(
      applyFilters(sampleCars, { brand: "مدیران خودرو" }).map((c) => c.id),
    ).toEqual(["mvm-x22"]);
    expect(applyFilters(sampleCars, { brand: "چری" }).map((c) => c.id)).toEqual(
      ["fownix-arrizo5"],
    );
    expect(applyFilters(sampleCars, { brand: "پژو" }).map((c) => c.id)).toEqual(
      ["peugeot-207-auto", "peugeot-206-manual"],
    );
    expect(
      applyFilters(sampleCars, { brand: "Peugeot" }).map((c) => c.id),
    ).toEqual(["peugeot-207-auto", "peugeot-206-manual"]);
  });

  it("matches models with mobile compounds, colloquial gearbox terms, brand+model, and Persian/English aliases", () => {
    expect(
      applyFilters(sampleCars, { model: "کوئیک" }).map((c) => c.id),
    ).toEqual(["quick-auto"]);
    expect(
      applyFilters(sampleCars, { model: "Quick" }).map((c) => c.id),
    ).toEqual(["quick-auto"]);
    expect(
      applyFilters(sampleCars, { model: "تیبا۲" }).map((c) => c.id),
    ).toEqual(["tiba-2"]);
    expect(
      applyFilters(sampleCars, { model: "دنا+" }).map((c) => c.id),
    ).toEqual(["dena-plus"]);
    expect(
      applyFilters(sampleCars, { model: "Dena+ Turbo" }).map((c) => c.id),
    ).toEqual(["dena-plus"]);
    expect(
      applyFilters(sampleCars, { model: "دناپلاس اتومات" }).map((c) => c.id),
    ).toEqual(["dena-plus"]);
    // Colloquial gearbox tokens inside `model` (including models whose trim omits "اتوماتیک").
    expect(
      applyFilters(sampleCars, { model: "تارا اتومات" }).map((c) => c.id),
    ).toEqual(["tara-auto"]);
    expect(
      applyFilters(sampleCars, { model: "تارا دنده" }).map((c) => c.id),
    ).toEqual(["tara-manual"]);
    expect(
      applyFilters(sampleCars, { model: "النترا اتومات" }).map((c) => c.id),
    ).toEqual(["hyundai-elantra"]);
    expect(
      applyFilters(sampleCars, { model: "تارا اتومات", gearbox: "manual" }),
    ).toEqual([]);
    // Brand + model combined inside `model` (common in LLM outputs and buyer prompts).
    expect(
      applyFilters(sampleCars, { model: "هایما S7" }).map((c) => c.id),
    ).toEqual(["haima-s7"]);
    expect(
      applyFilters(sampleCars, { model: "هایما اس ۷" }).map((c) => c.id),
    ).toEqual(["haima-s7"]);
    expect(
      applyFilters(sampleCars, { model: "ام‌وی‌ام ایکس ۲۲ پرو" }).map(
        (c) => c.id,
      ),
    ).toEqual(["mvm-x22"]);
    expect(
      applyFilters(sampleCars, { model: "MVM X22 Pro" }).map((c) => c.id),
    ).toEqual(["mvm-x22"]);
    expect(
      applyFilters(sampleCars, { model: "x22پرو" }).map((c) => c.id),
    ).toEqual(["mvm-x22"]);
    expect(
      applyFilters(sampleCars, { model: "فونیکس اریزو۵" }).map((c) => c.id),
    ).toEqual(["fownix-arrizo5"]);
    expect(
      applyFilters(sampleCars, { model: "Arrizo 5" }).map((c) => c.id),
    ).toEqual(["fownix-arrizo5"]);
    expect(
      applyFilters(sampleCars, { model: "سمند ال ایکس" }).map((c) => c.id),
    ).toEqual(["samand-lx"]);
    expect(
      applyFilters(sampleCars, { model: "207i پاناروما" }).map((c) => c.id),
    ).toEqual(["peugeot-207-auto"]);
    expect(
      applyFilters(sampleCars, { model: "206 Type 2" }).map((c) => c.id),
    ).toEqual(["peugeot-206-manual"]);
    // Token boundary safety: "۲۰" must not match "۲۰۶" or "۲۰۷".
    expect(applyFilters(sampleCars, { model: "۲۰" })).toEqual([]);
  });

  it("filters accurately by Persian/English city, gearbox, year range, price range, mileage max, and bodyCondition", () => {
    expect(applyFilters(sampleCars, { city: "تهران" }).map((c) => c.id)).toEqual(
      [
        "peugeot-207-auto",
        "dena-plus",
        "tara-auto",
        "mvm-x22",
        "haima-s7",
        "hyundai-elantra",
      ],
    );
    expect(
      applyFilters(sampleCars, { city: "Tehran" }).map((c) => c.id),
    ).toEqual([
      "peugeot-207-auto",
      "dena-plus",
      "tara-auto",
      "mvm-x22",
      "haima-s7",
      "hyundai-elantra",
    ]);
    expect(
      applyFilters(sampleCars, { city: "Esfahan" }).map((c) => c.id),
    ).toEqual(["samand-lx", "fownix-arrizo5"]);
    expect(
      applyFilters(sampleCars, { gearbox: "manual" }).map((c) => c.id),
    ).toEqual(["peugeot-206-manual", "tara-manual", "samand-lx", "tiba-2"]);
    expect(
      applyFilters(sampleCars, { minYear: 1401, maxYear: 1402 }).map(
        (c) => c.id,
      ),
    ).toEqual(["dena-plus", "quick-auto", "fownix-arrizo5", "haima-s7"]);
    expect(
      applyFilters(sampleCars, {
        minPriceToman: 1_900_000_000,
        maxPriceToman: 4_000_000_000,
      }).map((c) => c.id),
    ).toEqual([
      "peugeot-207-auto",
      "tara-manual",
      "quick-auto",
      "mvm-x22",
      "hyundai-elantra",
    ]);
    expect(
      applyFilters(sampleCars, { maxMileageKm: 30_000 }).map((c) => c.id),
    ).toEqual(["peugeot-207-auto", "tara-auto", "mvm-x22"]);
    expect(
      applyFilters(sampleCars, {
        city: "تهران",
        gearbox: "automatic",
        maxPriceToman: 4_000_000_000,
        bodyCondition: "clean",
      }).map((c) => c.id),
    ).toEqual(["peugeot-207-auto", "mvm-x22", "hyundai-elantra"]);
  });
});

describe("countBySource & 170-car dataset performance", () => {
  it("returns frozen zeroed counts for empty results and exact per-platform totals on cars.json (E5)", () => {
    const emptyCounts = countBySource([]);
    expect(Object.isFrozen(emptyCounts)).toBe(true);
    expect(emptyCounts).toEqual({
      divar: 0,
      bama: 0,
      sheypoor: 0,
      khodro45: 0,
    });

    const parsedLandingFilters = searchFiltersSchema.parse({
      city: "تهران",
      gearbox: "automatic",
      bodyCondition: "clean",
      maxPriceToman: 4_000_000_000,
    });
    const filtered = applyFilters(DATASET_CARS, parsedLandingFilters);
    const counts = countBySource(filtered);
    const sum =
      counts.divar + counts.bama + counts.sheypoor + counts.khodro45;

    expect(filtered.length).toBeGreaterThanOrEqual(4);
    expect(sum).toBe(filtered.length);
    for (const source of ["divar", "bama", "sheypoor", "khodro45"] as const) {
      expect(counts[source]).toBe(
        filtered.filter((car) => car.source === source).length,
      );
    }

    // Real-dataset business check: landing compare prompt & Persian/English queries find matches.
    expect(
      applyFilters(DATASET_CARS, { model: "تارا اتومات" }).length,
    ).toBeGreaterThanOrEqual(3);
    expect(
      applyFilters(DATASET_CARS, { model: "هایما اس ۷" }).length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      applyFilters(DATASET_CARS, { model: "MVM X22 Pro", city: "Tehran" })
        .length,
    ).toBeGreaterThanOrEqual(1);
  });

  it("re-filters all 170 dataset listings in under 5 ms on average", () => {
    const filters = {
      city: "تهران",
      gearbox: "automatic" as const,
      bodyCondition: "minor_paint" as const,
      maxPriceToman: 4_500_000_000,
    };

    // Warm up JIT once, then average 50 runs to avoid single-sample OS jitter.
    applyFilters(DATASET_CARS, filters);

    const iterations = 50;
    const start = performance.now();
    for (let i = 0; i < iterations; i += 1) {
      const matched = applyFilters(DATASET_CARS, filters);
      countBySource(matched);
    }
    const averageMs = (performance.now() - start) / iterations;

    expect(averageMs).toBeLessThan(5);
  });
});
