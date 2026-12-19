import type { CarSource } from "./schemas/car.schema";

export type PlatformSourceMeta = {
  readonly id: CarSource;
  readonly label: string;
  readonly dotClass: string;
  readonly textClass: string;
};

/**
 * Single source of truth for the four Phase 1 classifieds platforms, shared
 * across chat (HeroGreeting) and search (RoadTracker, CarCard).
 */
export const PLATFORM_SOURCES: readonly PlatformSourceMeta[] = [
  {
    id: "divar",
    label: "دیوار",
    dotClass: "bg-divar",
    textClass: "text-divar",
  },
  {
    id: "bama",
    label: "باما",
    dotClass: "bg-bama",
    textClass: "text-bama",
  },
  {
    id: "sheypoor",
    label: "شیپور",
    dotClass: "bg-sheypoor",
    textClass: "text-sheypoor",
  },
  {
    id: "khodro45",
    label: "خودرو ۴۵",
    dotClass: "bg-khodro45",
    textClass: "text-khodro45",
  },
] as const;

const PLATFORM_SOURCE_BY_ID: Readonly<Record<CarSource, PlatformSourceMeta>> = {
  divar: PLATFORM_SOURCES[0],
  bama: PLATFORM_SOURCES[1],
  sheypoor: PLATFORM_SOURCES[2],
  khodro45: PLATFORM_SOURCES[3],
};

export function getPlatformSource(id: CarSource): PlatformSourceMeta {
  return PLATFORM_SOURCE_BY_ID[id];
}
