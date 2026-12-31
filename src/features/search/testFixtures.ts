import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import type { Car } from "@/lib/schemas/car.schema";

/**
 * Small hand-checked listing set shared by search hook and organism tests.
 * With `TEHRAN_CLEAN_AUTO_FILTERS` only `t-tara` matches; dropping the city
 * chip adds `t-shahin`; `{ city: "تهران", gearbox: "manual" }` matches nothing.
 */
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

export const SEARCH_TEST_CARS: readonly Car[] = [
  {
    id: "t-tara",
    source: "divar",
    brand: "ایران‌خودرو",
    model: "تارا",
    year: 1404,
    mileageKm: 18_000,
    priceToman: 3_700_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: CLEAN_PANELS,
    postedAt: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "t-x22",
    source: "bama",
    brand: "ام‌وی‌ام",
    model: "X22 پرو",
    year: 1403,
    mileageKm: 31_000,
    priceToman: 3_400_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: { ...CLEAN_PANELS, fr: "painted" },
    postedAt: "2026-12-17T10:00:00.000Z",
  },
  {
    id: "t-shahin",
    source: "sheypoor",
    brand: "سایپا",
    model: "شاهین",
    year: 1403,
    mileageKm: 42_000,
    priceToman: 2_800_000_000,
    city: "کرج",
    gearbox: "automatic",
    bodyPaint: CLEAN_PANELS,
    postedAt: "2026-12-15T10:00:00.000Z",
  },
  {
    id: "t-pride",
    source: "khodro45",
    brand: "سایپا",
    model: "پراید ۱۳۱",
    year: 1398,
    mileageKm: 112_000,
    priceToman: 940_000_000,
    city: "اصفهان",
    gearbox: "manual",
    bodyPaint: CLEAN_PANELS,
    postedAt: "2026-12-12T10:00:00.000Z",
  },
];

export const TEHRAN_CLEAN_AUTO_FILTERS: SearchFilterCriteria = {
  city: "تهران",
  gearbox: "automatic",
  bodyCondition: "clean",
  maxPriceToman: 4_000_000_000,
};

export const NO_MATCH_FILTERS: SearchFilterCriteria = {
  city: "تهران",
  gearbox: "manual",
};

/** Fixed clock (Shamsi 1405) so relevance and match reasons are deterministic. */
export const SEARCH_TEST_REFERENCE_DATE = new Date("2026-12-19T12:00:00.000Z");
