/**
 * Public surface of the search feature (ARCHITECTURE.md: features expose a
 * small API via `index.ts`; other layers must not import feature internals).
 */
export { BodyPaintMap, describeBodyPaint } from "./components/BodyPaintMap";
export { CarCard, CarCardSkeleton } from "./components/CarCard";
export {
  CarCarousel,
  type CarCarouselItem,
} from "./components/CarCarousel";
export { CarSilhouette } from "./components/CarSilhouette";
export { EmptyResults } from "./components/EmptyResults";
export { FilterChipBar } from "./components/FilterChipBar";
export { RoadTracker } from "./components/RoadTracker";
export {
  SearchResultBlock,
  type SearchResultBlockProps,
} from "./components/SearchResultBlock";
export {
  useSearchResults,
  type SearchResultsStatus,
  type UseSearchResultsOptions,
  type UseSearchResultsResult,
} from "./hooks/useSearchResults";
