import { describe, expect, it } from "vitest";
import {
  bodyPanelSchema,
  carSchema,
  carSourceSchema,
  type BodyPanel,
  type Car,
} from "@/lib/schemas/car.schema";
import { CARS_GENERATOR_CONFIG } from "../../scripts/cars.config";
import { generateCarsDataset } from "../../scripts/generateCars";
import rawCarsData from "./cars.json";

const ALL_PANELS: readonly BodyPanel[] = bodyPanelSchema.options;
const DUAL_GEARBOX_MODELS = [
  "کوییک",
  "شاهین",
  "پژو ۲۰۷",
  "دنا پلاس",
  "تارا",
] as const;

function isAllOriginal(car: Car): boolean {
  return ALL_PANELS.every((panel) => car.bodyPaint[panel] === "original");
}

function isMinorNonStructuralPaint(car: Car): boolean {
  if (
    car.bodyPaint.roof !== "original" ||
    car.bodyPaint.pillars !== "original"
  ) {
    return false;
  }
  let painted = 0;
  for (const panel of ALL_PANELS) {
    const status = car.bodyPaint[panel];
    if (status === "replaced") return false;
    if (status === "painted") painted += 1;
  }
  return painted >= 1 && painted <= 2;
}

function hasReplacedPanel(car: Car): boolean {
  return ALL_PANELS.some((panel) => car.bodyPaint[panel] === "replaced");
}

function hasStructuralDamage(car: Car): boolean {
  return (
    car.bodyPaint.roof !== "original" || car.bodyPaint.pillars !== "original"
  );
}

describe("src/data/cars.json dataset (T7 / E1 / Decision 0015)", () => {
  const parsedCars: Car[] = rawCarsData.map((entry) => carSchema.parse(entry));

  it("satisfies E1 volume, unique IDs, Zod schema, and 8 explicit bodyPaint panels", () => {
    expect(rawCarsData.length).toBe(CARS_GENERATOR_CONFIG.totalCount);
    expect(rawCarsData.length).toBeGreaterThanOrEqual(150);

    const ids = new Set(parsedCars.map((car) => car.id));
    expect(ids.size).toBe(parsedCars.length);

    const anchorMs = Date.parse(CARS_GENERATOR_CONFIG.anchorIso);
    const minPostedMs =
      anchorMs - CARS_GENERATOR_CONFIG.postedWindowDays * 24 * 60 * 60 * 1_000;

    for (const rawEntry of rawCarsData) {
      const result = carSchema.safeParse(rawEntry);
      expect(result.success).toBe(true);
      expect(Object.keys(rawEntry.bodyPaint).sort()).toEqual(
        [...ALL_PANELS].sort(),
      );
    }

    for (const car of parsedCars) {
      expect(
        car.priceToman % CARS_GENERATOR_CONFIG.pricing.priceRoundStepToman,
      ).toBe(0);
      expect(car.url).toBeDefined();
      expect(
        car.url?.startsWith(CARS_GENERATOR_CONFIG.sourceUrlPrefixes[car.source]),
      ).toBe(true);
      const postedMs = Date.parse(car.postedAt);
      expect(postedMs).toBeGreaterThanOrEqual(minPostedMs);
      expect(postedMs).toBeLessThanOrEqual(anchorMs);
    }
  });

  it("covers all 19 models, dual-gearbox splits, all 4 sources, and >= 6 cities with Tehran highest", () => {
    const distinctModels = new Set(parsedCars.map((car) => car.model));
    expect(distinctModels.size).toBeGreaterThanOrEqual(15);
    expect(distinctModels.size).toBe(CARS_GENERATOR_CONFIG.models.length);
    for (const configured of CARS_GENERATOR_CONFIG.models) {
      expect(distinctModels.has(configured.model)).toBe(true);
    }

    for (const modelName of DUAL_GEARBOX_MODELS) {
      const gearboxes = new Set(
        parsedCars
          .filter((car) => car.model === modelName)
          .map((car) => car.gearbox),
      );
      expect(gearboxes).toEqual(new Set(["manual", "automatic"]));
    }

    const distinctSources = new Set(parsedCars.map((car) => car.source));
    expect(distinctSources).toEqual(new Set(carSourceSchema.options));

    const cityCounts = new Map<string, number>();
    for (const car of parsedCars) {
      cityCounts.set(car.city, (cityCounts.get(car.city) ?? 0) + 1);
    }
    expect(cityCounts.size).toBeGreaterThanOrEqual(6);
    expect(cityCounts.size).toBe(CARS_GENERATOR_CONFIG.cities.length);

    const tehranCount = cityCounts.get("تهران") ?? 0;
    for (const [city, count] of cityCounts.entries()) {
      if (city !== "تهران") {
        expect(tehranCount).toBeGreaterThan(count);
      }
    }
  });

  it("includes clean, minor non-structural paint, replaced-panel, and structural-damage cars", () => {
    const cleanCount = parsedCars.filter(isAllOriginal).length;
    const minorPaintCount = parsedCars.filter(isMinorNonStructuralPaint).length;
    const replacedCount = parsedCars.filter(hasReplacedPanel).length;
    const structuralCount = parsedCars.filter(hasStructuralDamage).length;

    expect(cleanCount).toBeGreaterThan(0);
    expect(minorPaintCount).toBeGreaterThan(0);
    expect(replacedCount).toBeGreaterThan(0);
    expect(structuralCount).toBeGreaterThan(0);
  });

  it("provides rich matches for primary M2/M4 demo queries", () => {
    const tehranAutoCleanUnder4B = parsedCars.filter(
      (car) =>
        car.city === "تهران" &&
        car.gearbox === "automatic" &&
        isAllOriginal(car) &&
        car.priceToman <= 4_000_000_000,
    );
    expect(tehranAutoCleanUnder4B.length).toBeGreaterThanOrEqual(4);

    const taraAutoSources = new Set(
      parsedCars
        .filter((car) => car.model === "تارا" && car.gearbox === "automatic")
        .map((car) => car.source),
    );
    expect(taraAutoSources.size).toBeGreaterThanOrEqual(3);
  });

  it("is 100% deterministic and matches generateCarsDataset(CARS_GENERATOR_CONFIG)", () => {
    const regenerated = generateCarsDataset(CARS_GENERATOR_CONFIG);
    expect(regenerated).toEqual(rawCarsData);

    const differentSeed = generateCarsDataset({
      ...CARS_GENERATOR_CONFIG,
      seed: CARS_GENERATOR_CONFIG.seed + 1,
    });
    expect(differentSeed).not.toEqual(regenerated);
  });
});
