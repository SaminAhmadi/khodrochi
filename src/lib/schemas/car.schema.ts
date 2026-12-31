import { z } from "zod";

/**
 * Classifieds sources supported in Phase 1 mock data (PRD §7.1).
 */
export const carSourceSchema = z.enum([
  "divar",
  "bama",
  "sheypoor",
  "khodro45",
]);
export type CarSource = z.infer<typeof carSourceSchema>;

export const gearboxSchema = z.enum(["manual", "automatic"]);
export type Gearbox = z.infer<typeof gearboxSchema>;

/**
 * Body panels tracked for the 2D/3D paint map and deal-score structural penalties (PRD §7.2).
 */
export const bodyPanelSchema = z.enum([
  "hood",
  "roof",
  "trunk",
  "fl",
  "fr",
  "rl",
  "rr",
  "pillars",
]);
export type BodyPanel = z.infer<typeof bodyPanelSchema>;

export const panelStatusSchema = z.enum(["original", "painted", "replaced"]);
export type PanelStatus = z.infer<typeof panelStatusSchema>;

export const bodyConditionFilterSchema = z.enum([
  "clean",
  "minor_paint",
  "any",
]);
export type BodyConditionFilter = z.infer<typeof bodyConditionFilterSchema>;

/**
 * Reasonable Shamsi (Solar Hijri) production year bounds for Iranian market listings (Decision D3).
 */
export const SHAMSI_YEAR_MIN = 1360;
export const SHAMSI_YEAR_MAX = 1410;

export const shamsiYearSchema = z
  .number()
  .int()
  .min(SHAMSI_YEAR_MIN)
  .max(SHAMSI_YEAR_MAX);

/**
 * Phase 1 car listing schema (PRD §7.1).
 */
export const carSchema = z.object({
  id: z.string().trim().min(1),
  source: carSourceSchema,
  brand: z.string().trim().min(1),
  model: z.string().trim().min(1),
  trim: z.string().trim().min(1).optional(),
  year: shamsiYearSchema,
  mileageKm: z.number().int().min(0),
  priceToman: z.number().int().positive(),
  city: z.string().trim().min(1),
  gearbox: gearboxSchema,
  bodyPaint: z.record(bodyPanelSchema, panelStatusSchema),
  url: z.url().optional(),
  postedAt: z.iso.datetime(),
});
export type Car = z.infer<typeof carSchema>;

const optionalTextFilter = z
  .string()
  .trim()
  .min(1)
  .nullish()
  .transform((value) => (value ? value : undefined));

const optionalPositiveInt = z
  .number()
  .int()
  .positive()
  .nullish()
  .transform((value) => value ?? undefined);

const optionalShamsiYear = shamsiYearSchema
  .nullish()
  .transform((value) => value ?? undefined);

/**
 * Structured search filters extracted from user prompts (PRD FR-11).
 * Uses `.nullish()` so LLM outputs returning `null` instead of omitting keys validate cleanly.
 */
export const searchFiltersSchema = z
  .object({
    brand: optionalTextFilter,
    model: optionalTextFilter,
    minYear: optionalShamsiYear,
    maxYear: optionalShamsiYear,
    minPriceToman: optionalPositiveInt,
    maxPriceToman: optionalPositiveInt,
    maxMileageKm: z
      .number()
      .int()
      .min(0)
      .nullish()
      .transform((value) => value ?? undefined),
    gearbox: gearboxSchema
      .nullish()
      .transform((value) => value ?? undefined),
    city: optionalTextFilter,
    bodyCondition: bodyConditionFilterSchema
      .nullish()
      .transform((value) => value ?? undefined),
  })
  .refine(
    (filters) =>
      filters.minYear === undefined ||
      filters.maxYear === undefined ||
      filters.minYear <= filters.maxYear,
    {
      message: "minYear must be less than or equal to maxYear",
      path: ["minYear"],
    },
  )
  .refine(
    (filters) =>
      filters.minPriceToman === undefined ||
      filters.maxPriceToman === undefined ||
      filters.minPriceToman <= filters.maxPriceToman,
    {
      message: "minPriceToman must be less than or equal to maxPriceToman",
      path: ["minPriceToman"],
    },
  );
export type SearchFilters = z.infer<typeof searchFiltersSchema>;
