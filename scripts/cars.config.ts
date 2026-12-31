import type { CarSource, Gearbox } from "../src/lib/schemas/car.schema.ts";

export type WeightedOption<T> = {
  readonly value: T;
  readonly weight: number;
};

export type CarVariantConfig = {
  readonly gearbox: Gearbox;
  readonly basePriceToman: number;
  readonly trims: readonly string[];
  readonly weight?: number;
};

export type CarModelConfig = {
  readonly brand: string;
  readonly model: string;
  readonly minYear: number;
  readonly maxYear: number;
  readonly refYear: number;
  readonly weight: number;
  readonly variants: readonly CarVariantConfig[];
};

export type CarsGeneratorConfig = {
  readonly seed: number;
  readonly totalCount: number;
  readonly currentShamsiYear: number;
  readonly anchorIso: string;
  readonly postedWindowDays: number;
  readonly minDistinctSourcesPerVariant: number;
  readonly sources: readonly WeightedOption<CarSource>[];
  readonly sourceUrlPrefixes: Readonly<Record<CarSource, string>>;
  readonly cities: readonly WeightedOption<string>[];
  readonly pricing: {
    readonly olderYearDiscountPerYear: number;
    readonly newerYearBonusPerYear: number;
    readonly expectedKmPerYear: number;
    readonly mileageSpreadRatio: number;
    readonly currentYearMaxMileageKm: number;
    readonly mileageRoundStepKm: number;
    readonly excessMileageDiscountPer10k: number;
    readonly paintedPanelDiscount: number;
    readonly replacedPanelDiscount: number;
    readonly noiseRatio: number;
    readonly priceRoundStepToman: number;
    readonly minCombinedFactor: number;
  };
  readonly paintDistribution: {
    readonly cleanShare: number;
    readonly minorPaintShare: number;
    readonly minorSinglePanelShare: number;
    readonly heavyReplacedRange: readonly [number, number];
    readonly heavyPaintedRange: readonly [number, number];
    readonly structuralDamageProbabilityInHeavy: number;
  };
  readonly models: readonly CarModelConfig[];
};

/**
 * Tunable configuration for Phase 1 mock car listings (Decision 0015).
 * Prices are illustrative late-1405 market approximations in Toman, not valuations.
 */
export const CARS_GENERATOR_CONFIG: CarsGeneratorConfig = {
  seed: 20261219,
  totalCount: 170,
  currentShamsiYear: 1405,
  anchorIso: "2026-12-19T12:00:00.000Z",
  postedWindowDays: 30,
  minDistinctSourcesPerVariant: 3,
  sources: [
    { value: "divar", weight: 0.35 },
    { value: "bama", weight: 0.3 },
    { value: "sheypoor", weight: 0.2 },
    { value: "khodro45", weight: 0.15 },
  ],
  sourceUrlPrefixes: {
    divar: "https://divar.ir/v/khodrochi-",
    bama: "https://bama.ir/car/detail-",
    sheypoor: "https://www.sheypoor.com/v/khodrochi-",
    khodro45: "https://khodro45.com/used-car/",
  },
  cities: [
    { value: "تهران", weight: 0.38 },
    { value: "کرج", weight: 0.14 },
    { value: "مشهد", weight: 0.12 },
    { value: "اصفهان", weight: 0.11 },
    { value: "شیراز", weight: 0.09 },
    { value: "تبریز", weight: 0.07 },
    { value: "قم", weight: 0.05 },
    { value: "اهواز", weight: 0.04 },
  ],
  pricing: {
    olderYearDiscountPerYear: 0.06,
    newerYearBonusPerYear: 0.04,
    expectedKmPerYear: 20_000,
    mileageSpreadRatio: 0.35,
    currentYearMaxMileageKm: 12_000,
    mileageRoundStepKm: 500,
    excessMileageDiscountPer10k: 0.015,
    paintedPanelDiscount: 0.03,
    replacedPanelDiscount: 0.06,
    noiseRatio: 0.07,
    priceRoundStepToman: 5_000_000,
    minCombinedFactor: 0.3,
  },
  paintDistribution: {
    cleanShare: 0.55,
    minorPaintShare: 0.3,
    minorSinglePanelShare: 0.55,
    heavyReplacedRange: [1, 3],
    heavyPaintedRange: [0, 2],
    structuralDamageProbabilityInHeavy: 0.45,
  },
  models: [
    {
      brand: "سایپا", model: "پراید ۱۳۱", minYear: 1388, maxYear: 1399, refYear: 1398, weight: 6,
      variants: [{ gearbox: "manual", basePriceToman: 950_000_000, trims: ["ساده", "فول دو ایربگ"] }],
    },
    {
      brand: "سایپا", model: "تیبا ۲", minYear: 1394, maxYear: 1401, refYear: 1400, weight: 5,
      variants: [{ gearbox: "manual", basePriceToman: 1_300_000_000, trims: ["ساده", "پلاس"] }],
    },
    {
      brand: "سایپا", model: "کوییک", minYear: 1397, maxYear: 1403, refYear: 1401, weight: 8,
      variants: [
        { gearbox: "manual", basePriceToman: 1_600_000_000, trims: ["دنده‌ای ساده", "دنده‌ای دو رنگ"] },
        { gearbox: "automatic", basePriceToman: 2_000_000_000, trims: ["اتوماتیک پلاس", "اتوماتیک فول"] },
      ],
    },
    {
      brand: "سایپا", model: "شاهین", minYear: 1400, maxYear: 1404, refYear: 1403, weight: 7,
      variants: [
        { gearbox: "manual", basePriceToman: 2_400_000_000, trims: ["دنده‌ای سانروف‌دار", "دنده‌ای ساده"] },
        { gearbox: "automatic", basePriceToman: 2_900_000_000, trims: ["اتوماتیک پلاس", "اتوماتیک سانروف‌دار"] },
      ],
    },
    {
      brand: "ایران‌خودرو", model: "سمند LX", minYear: 1390, maxYear: 1400, refYear: 1398, weight: 4,
      variants: [{ gearbox: "manual", basePriceToman: 1_300_000_000, trims: ["ساده", "موتور ملی"] }],
    },
    {
      brand: "ایران‌خودرو", model: "پژو پارس", minYear: 1392, maxYear: 1403, refYear: 1401, weight: 6,
      variants: [{ gearbox: "manual", basePriceToman: 1_900_000_000, trims: ["سال", "موتور جدید"] }],
    },
    {
      brand: "ایران‌خودرو", model: "پژو ۲۰۶ تیپ ۲", minYear: 1392, maxYear: 1402, refYear: 1399, weight: 7,
      variants: [{ gearbox: "manual", basePriceToman: 1_900_000_000, trims: ["ساده", "سقف شیشه‌ای"] }],
    },
    {
      brand: "ایران‌خودرو", model: "پژو ۲۰۷", minYear: 1398, maxYear: 1404, refYear: 1403, weight: 10,
      variants: [
        { gearbox: "manual", basePriceToman: 3_300_000_000, trims: ["دنده‌ای هیدرولیک", "دنده‌ای پانوراما"] },
        { gearbox: "automatic", basePriceToman: 4_300_000_000, trims: ["اتوماتیک", "اتوماتیک پانوراما"], weight: 1.4 },
      ],
    },
    {
      brand: "ایران‌خودرو", model: "رانا پلاس", minYear: 1398, maxYear: 1403, refYear: 1402, weight: 4,
      variants: [{ gearbox: "manual", basePriceToman: 2_100_000_000, trims: ["ساده", "پانوراما"] }],
    },
    {
      brand: "ایران‌خودرو", model: "سورن پلاس", minYear: 1398, maxYear: 1403, refYear: 1402, weight: 4,
      variants: [{ gearbox: "manual", basePriceToman: 2_400_000_000, trims: ["بنزینی", "موتور ملی"] }],
    },
    {
      brand: "ایران‌خودرو", model: "دنا پلاس", minYear: 1397, maxYear: 1404, refYear: 1403, weight: 9,
      variants: [
        { gearbox: "manual", basePriceToman: 3_200_000_000, trims: ["دنده‌ای ساده", "دنده‌ای توربو"] },
        { gearbox: "automatic", basePriceToman: 4_300_000_000, trims: ["توربو اتوماتیک", "توربو اتوماتیک آپشنال"], weight: 1.3 },
      ],
    },
    {
      brand: "ایران‌خودرو", model: "تارا", minYear: 1400, maxYear: 1405, refYear: 1404, weight: 10,
      variants: [
        { gearbox: "manual", basePriceToman: 3_100_000_000, trims: ["دنده‌ای", "دنده‌ای ارتقایافته"] },
        { gearbox: "automatic", basePriceToman: 4_300_000_000, trims: ["اتوماتیک", "اتوماتیک ارتقایافته"], weight: 1.6 },
      ],
    },
    {
      brand: "ام‌وی‌ام", model: "X22 پرو", minYear: 1400, maxYear: 1404, refYear: 1403, weight: 5,
      variants: [{ gearbox: "automatic", basePriceToman: 3_500_000_000, trims: ["اکسلنت", "آپشنال"] }],
    },
    {
      brand: "ام‌وی‌ام", model: "X55 پرو", minYear: 1400, maxYear: 1404, refYear: 1403, weight: 4,
      variants: [{ gearbox: "automatic", basePriceToman: 5_000_000_000, trims: ["اکسلنت", "اکسلنت اسپرت"] }],
    },
    {
      brand: "فونیکس", model: "آریزو ۵", minYear: 1399, maxYear: 1404, refYear: 1403, weight: 5,
      variants: [{ gearbox: "automatic", basePriceToman: 4_200_000_000, trims: ["توربو اکسلنت", "اسپرت"] }],
    },
    {
      brand: "فونیکس", model: "تیگو ۷", minYear: 1398, maxYear: 1404, refYear: 1403, weight: 4,
      variants: [{ gearbox: "automatic", basePriceToman: 6_500_000_000, trims: ["اکسلنت", "پرو اکسلنت"] }],
    },
    {
      brand: "هایما", model: "S7", minYear: 1398, maxYear: 1403, refYear: 1402, weight: 4,
      variants: [{ gearbox: "automatic", basePriceToman: 4_500_000_000, trims: ["توربو", "توربو پلاس"] }],
    },
    {
      brand: "هیوندای", model: "النترا", minYear: 1394, maxYear: 1396, refYear: 1395, weight: 4,
      variants: [{ gearbox: "automatic", basePriceToman: 3_500_000_000, trims: ["فول شرکتی", "نیمه‌فول"] }],
    },
    {
      brand: "کیا", model: "سراتو", minYear: 1395, maxYear: 1397, refYear: 1396, weight: 4,
      variants: [{ gearbox: "automatic", basePriceToman: 3_800_000_000, trims: ["آپشنال", "فول وارداتی"] }],
    },
  ],
};
