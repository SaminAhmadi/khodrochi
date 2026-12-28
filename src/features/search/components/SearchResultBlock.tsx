"use client";

import type { ReactNode } from "react";
import { StateCard } from "@/components/ui/molecules/StateCard";
import { cn } from "@/lib/cn";
import type { PerSourceCounts } from "@/lib/filters/applyFilters";
import { describeFilterChips } from "@/lib/filters/describeFilters";
import {
  useSearchResults,
  type UseSearchResultsOptions,
} from "../hooks/useSearchResults";
import { CarCarousel } from "./CarCarousel";
import { EmptyResults } from "./EmptyResults";
import { FilterChipBar } from "./FilterChipBar";
import { RoadTracker } from "./RoadTracker";

export type SearchResultBlockProps = UseSearchResultsOptions & {
  /** Assistant prose (FR-21) rendered between the road tracker and the chips. */
  summary?: ReactNode;
  /** Drive the road tracker on live turns; pass `false` for restored history. */
  animateRoad?: boolean;
  className?: string;
};

const EMPTY_COUNTS: PerSourceCounts = {
  divar: 0,
  bama: 0,
  sheypoor: 0,
  khodro45: 0,
};

const SECTION_LABEL = "نتایج جستجوی خودرو";
const LOAD_ERROR_TITLE = "بارگذاری آگهی‌ها ناموفق بود";
const LOAD_ERROR_DESCRIPTION =
  "فهرست آگهی‌ها بارگذاری نشد. اتصال اینترنت رو بررسی کن و دوباره تلاش کن؛ فیلترهات حفظ می‌شن.";
const RETRY_LABEL = "تلاش دوباره";

/**
 * Complete search answer organism (PRD FR-20…FR-25): road tracker → summary →
 * removable/restorable chips → car carousel or empty-state relaxation, with
 * loading, error, and empty states handled in one place.
 */
export function SearchResultBlock({
  summary,
  animateRoad = true,
  className,
  ...searchOptions
}: SearchResultBlockProps) {
  const search = useSearchResults(searchOptions);

  if (search.status === "error") {
    return (
      <StateCard
        variant="error"
        title={LOAD_ERROR_TITLE}
        description={LOAD_ERROR_DESCRIPTION}
        actionLabel={RETRY_LABEL}
        onAction={search.retryLoad}
        className={className}
      />
    );
  }

  const { outcome } = search;
  const isLoading = outcome === null;
  const hasActiveFilters = describeFilterChips(search.filters).length > 0;

  return (
    <section
      aria-label={SECTION_LABEL}
      aria-busy={isLoading || undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <RoadTracker
        counts={outcome?.perSourceCounts ?? EMPTY_COUNTS}
        loading={isLoading}
        animate={animateRoad}
      />

      {summary}

      {isLoading ? (
        <CarCarousel items={[]} loading />
      ) : (
        <>
          <FilterChipBar
            filters={search.filters}
            originalFilters={search.originalFilters}
            resultCount={outcome.total}
            onRemoveChip={search.removeChip}
            onRestoreFilters={search.restoreFilters}
          />
          {outcome.total > 0 ? (
            <CarCarousel items={search.carouselItems} />
          ) : (
            <EmptyResults
              suggestion={outcome.relaxSuggestion}
              onApplySuggestion={search.replaceFilters}
              onClearAllFilters={
                hasActiveFilters ? search.clearAllFilters : undefined
              }
            />
          )}
        </>
      )}
    </section>
  );
}
