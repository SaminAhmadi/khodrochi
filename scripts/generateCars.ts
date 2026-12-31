import type { BodyPanel, Car, CarSource, PanelStatus } from "../src/lib/schemas/car.schema.ts";
import {
  CARS_GENERATOR_CONFIG, type CarModelConfig, type CarsGeneratorConfig,
  type CarVariantConfig, type WeightedOption,
} from "./cars.config.ts";

const ALL_BODY_PANELS: readonly BodyPanel[] = ["hood", "roof", "trunk", "fl", "fr", "rl", "rr", "pillars"];
const NON_STRUCTURAL_PANELS: readonly BodyPanel[] = ["hood", "trunk", "fl", "fr", "rl", "rr"];
const STRUCTURAL_PANELS: readonly BodyPanel[] = ["roof", "pillars"];
const SECONDS_PER_DAY = 24 * 60 * 60;
const MS_PER_SECOND = 1_000;
const EXCESS_MILEAGE_UNIT_KM = 10_000;
const MINOR_SINGLE_PANEL_COUNT = 1;
const MINOR_DOUBLE_PANEL_COUNT = 2;
const CAR_ID_PAD_DIGITS = 3;

type ScheduledVariant = { readonly modelConfig: CarModelConfig; readonly variant: CarVariantConfig };

/** Deterministic 32-bit `mulberry32` PRNG returning floats in `[0, 1)`. */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

function pickWeighted<T>(options: readonly WeightedOption<T>[], rng: () => number): T {
  const totalWeight = options.reduce((sum, item) => sum + item.weight, 0);
  let threshold = rng() * totalWeight;
  for (const option of options) {
    threshold -= option.weight;
    if (threshold <= 0) return option.value;
  }
  return options[options.length - 1].value;
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

function pickIntInRange(range: readonly [number, number], rng: () => number): number {
  return range[0] + Math.floor(rng() * (range[1] - range[0] + 1));
}

function shuffleInPlace<T>(items: T[], rng: () => number): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function pickDistinctPanels(pool: readonly BodyPanel[], count: number, rng: () => number): BodyPanel[] {
  return shuffleInPlace([...pool], rng).slice(0, count);
}

function createOriginalBodyPaint(): Record<BodyPanel, PanelStatus> {
  return {
    hood: "original", roof: "original", trunk: "original", fl: "original",
    fr: "original", rl: "original", rr: "original", pillars: "original",
  };
}

function generateHeavyBodyPaint(config: CarsGeneratorConfig, rng: () => number): Record<BodyPanel, PanelStatus> {
  const paint = createOriginalBodyPaint();
  const { heavyReplacedRange, heavyPaintedRange, structuralDamageProbabilityInHeavy } =
    config.paintDistribution;
  const replacedCount = pickIntInRange(heavyReplacedRange, rng);
  const paintedCount = pickIntInRange(heavyPaintedRange, rng);
  const totalAffected = replacedCount + paintedCount;
  const includeStructural = rng() < structuralDamageProbabilityInHeavy;

  let chosen: BodyPanel[];
  if (includeStructural) {
    const structural = pickRandom(STRUCTURAL_PANELS, rng);
    const restPool = ALL_BODY_PANELS.filter((panel) => panel !== structural);
    chosen = shuffleInPlace(
      [structural, ...pickDistinctPanels(restPool, totalAffected - 1, rng)],
      rng,
    );
  } else {
    chosen = pickDistinctPanels(NON_STRUCTURAL_PANELS, totalAffected, rng);
  }

  for (let i = 0; i < chosen.length; i += 1) {
    paint[chosen[i]] = i < replacedCount ? "replaced" : "painted";
  }
  return paint;
}

function generateBodyPaint(config: CarsGeneratorConfig, rng: () => number): Record<BodyPanel, PanelStatus> {
  const roll = rng();
  const { cleanShare, minorPaintShare, minorSinglePanelShare } = config.paintDistribution;
  if (roll < cleanShare) return createOriginalBodyPaint();
  if (roll < cleanShare + minorPaintShare) {
    const paint = createOriginalBodyPaint();
    const count =
      rng() < minorSinglePanelShare ? MINOR_SINGLE_PANEL_COUNT : MINOR_DOUBLE_PANEL_COUNT;
    for (const panel of pickDistinctPanels(NON_STRUCTURAL_PANELS, count, rng)) {
      paint[panel] = "painted";
    }
    return paint;
  }
  return generateHeavyBodyPaint(config, rng);
}

function computeMileage(year: number, config: CarsGeneratorConfig, rng: () => number): { mileageKm: number; mileageFactor: number } {
  const { pricing, currentShamsiYear } = config;
  const age = Math.max(0, currentShamsiYear - year);
  const expectedKm = pricing.expectedKmPerYear * age;
  const rawKm =
    age === 0
      ? rng() * pricing.currentYearMaxMileageKm
      : expectedKm * (1 + (rng() * 2 - 1) * pricing.mileageSpreadRatio);
  const step = pricing.mileageRoundStepKm;
  const mileageKm = Math.max(0, Math.round(rawKm / step) * step);
  const excessKm = Math.max(0, mileageKm - expectedKm);
  const mileageFactor =
    1 - (excessKm / EXCESS_MILEAGE_UNIT_KM) * pricing.excessMileageDiscountPer10k;
  return { mileageKm, mileageFactor };
}

function computePriceToman(
  params: {
    basePriceToman: number;
    year: number;
    refYear: number;
    mileageFactor: number;
    bodyPaint: Record<BodyPanel, PanelStatus>;
  },
  config: CarsGeneratorConfig,
  rng: () => number,
): number {
  const { pricing } = config;
  const yearDelta = params.year - params.refYear;
  const yearFactor =
    yearDelta >= 0
      ? 1 + yearDelta * pricing.newerYearBonusPerYear
      : 1 + yearDelta * pricing.olderYearDiscountPerYear;

  let paintedCount = 0;
  let replacedCount = 0;
  for (const panel of ALL_BODY_PANELS) {
    if (params.bodyPaint[panel] === "painted") paintedCount += 1;
    if (params.bodyPaint[panel] === "replaced") replacedCount += 1;
  }
  const paintFactor =
    1 -
    paintedCount * pricing.paintedPanelDiscount -
    replacedCount * pricing.replacedPanelDiscount;
  const noiseFactor = 1 + (rng() * 2 - 1) * pricing.noiseRatio;
  const combined = Math.max(
    pricing.minCombinedFactor,
    yearFactor * params.mileageFactor * paintFactor * noiseFactor,
  );
  const step = pricing.priceRoundStepToman;
  return Math.max(step, Math.round((params.basePriceToman * combined) / step) * step);
}

function buildVariantSchedule(config: CarsGeneratorConfig, rng: () => number): ScheduledVariant[] {
  const schedule: ScheduledVariant[] = [];
  for (const modelConfig of config.models) {
    for (const variant of modelConfig.variants) {
      if (schedule.length < config.totalCount) schedule.push({ modelConfig, variant });
    }
  }
  const weightedModels = config.models.map((m) => ({ value: m, weight: m.weight }));
  while (schedule.length < config.totalCount) {
    const modelConfig = pickWeighted(weightedModels, rng);
    const weightedVariants = modelConfig.variants.map((v) => ({ value: v, weight: v.weight ?? 1 }));
    schedule.push({ modelConfig, variant: pickWeighted(weightedVariants, rng) });
  }
  return shuffleInPlace(schedule, rng);
}

/**
 * Overrides pure weighted sampling once a variant already has listings but still lacks
 * platform diversity, ensuring multi-listing variants (e.g. Tara automatic in M2/M4
 * cross-platform comparison demos) span at least `minDistinctSources` platforms.
 */
function pickSourceForVariant(
  sources: readonly WeightedOption<CarSource>[],
  minDistinctSources: number,
  seen: Set<CarSource>,
  countForVariant: number,
  rng: () => number,
): CarSource {
  const targetDistinct = Math.min(minDistinctSources, sources.length);
  if (countForVariant >= targetDistinct - 1 && seen.size < targetDistinct) {
    const unseen = sources.filter((item) => !seen.has(item.value));
    if (unseen.length > 0) return pickWeighted(unseen, rng);
  }
  return pickWeighted(sources, rng);
}

export function generateCarsDataset(
  config: CarsGeneratorConfig = CARS_GENERATOR_CONFIG,
): Car[] {
  const rng = createSeededRng(config.seed);
  const anchorMs = Date.parse(config.anchorIso);
  const windowSeconds = config.postedWindowDays * SECONDS_PER_DAY;
  const schedule = buildVariantSchedule(config, rng);
  const variantSources = new Map<string, { count: number; seen: Set<CarSource> }>();

  return schedule.map(({ modelConfig, variant }, index) => {
    const id = `car-${String(index + 1).padStart(CAR_ID_PAD_DIGITS, "0")}`;
    const variantKey = `${modelConfig.brand}:${modelConfig.model}:${variant.gearbox}`;
    const state = variantSources.get(variantKey) ?? { count: 0, seen: new Set<CarSource>() };
    const source = pickSourceForVariant(
      config.sources, config.minDistinctSourcesPerVariant, state.seen, state.count, rng,
    );
    state.count += 1;
    state.seen.add(source);
    variantSources.set(variantKey, state);

    const city = pickWeighted(config.cities, rng);
    const year = pickIntInRange([modelConfig.minYear, modelConfig.maxYear], rng);
    const trim = pickRandom(variant.trims, rng);
    const { mileageKm, mileageFactor } = computeMileage(year, config, rng);
    const bodyPaint = generateBodyPaint(config, rng);
    const priceToman = computePriceToman(
      { basePriceToman: variant.basePriceToman, year, refYear: modelConfig.refYear, mileageFactor, bodyPaint },
      config, rng,
    );
    const postedAt = new Date(
      anchorMs - Math.floor(rng() * windowSeconds) * MS_PER_SECOND,
    ).toISOString();

    return {
      id, source, brand: modelConfig.brand, model: modelConfig.model, trim,
      year, mileageKm, priceToman, city, gearbox: variant.gearbox, bodyPaint,
      url: `${config.sourceUrlPrefixes[source]}${id}`, postedAt,
    };
  });
}
