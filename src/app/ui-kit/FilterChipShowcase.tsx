"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/atoms/Button";
import { Card } from "@/components/ui/atoms/Card";
import { EmptyResults } from "@/features/search/components/EmptyResults";
import { FilterChipBar } from "@/features/search/components/FilterChipBar";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import {
  removeFilterChip,
  type FilterChipId,
} from "@/lib/filters/describeFilters";
import { searchCars } from "@/lib/filters/searchCars";
import type { Car } from "@/lib/schemas/car.schema";

const SHOWCASE_SHAMSI_YEAR = 1405;
const SHOWCASE_ANCHOR_MS = Date.parse("2026-12-19T00:00:00.000Z");

const INITIAL_SHOWCASE_FILTERS: SearchFilterCriteria = {
  city: "تهران",
  gearbox: "automatic",
  bodyCondition: "clean",
  maxPriceToman: 4_000_000_000,
};

const STRICT_EMPTY_FILTERS: SearchFilterCriteria = {
  city: "تهران",
  gearbox: "automatic",
  bodyCondition: "clean",
  maxPriceToman: 2_500_000_000,
};

export function FilterChipShowcase({ cars }: { cars: readonly Car[] }) {
  const [originFilters, setOriginFilters] = useState<SearchFilterCriteria>(
    INITIAL_SHOWCASE_FILTERS,
  );
  const [filters, setFilters] = useState<SearchFilterCriteria>(
    INITIAL_SHOWCASE_FILTERS,
  );

  const outcome = useMemo(
    () =>
      searchCars(cars, filters, {
        currentShamsiYear: SHOWCASE_SHAMSI_YEAR,
        nowMs: SHOWCASE_ANCHOR_MS,
      }),
    [cars, filters],
  );

  const emptyOutcome = useMemo(
    () =>
      searchCars(cars, STRICT_EMPTY_FILTERS, {
        currentShamsiYear: SHOWCASE_SHAMSI_YEAR,
        nowMs: SHOWCASE_ANCHOR_MS,
      }),
    [cars],
  );

  const handleRemoveChip = (chipId: FilterChipId) => {
    setFilters((prev) => removeFilterChip(prev, chipId));
  };

  return (
    <section
      aria-labelledby="filter-chips-heading"
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="filter-chips-heading"
              className="text-base font-extrabold text-ink"
            >
              نوار فیلترهای قابل حذف و بازگردانی
            </h2>
            <p className="mt-1 text-xs text-muted">
              اهداف لمسی ۴۴ پیکسلی، شمارنده زنده و انتقال هوشمند فوکوس صفحه‌کلید
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setOriginFilters(STRICT_EMPTY_FILTERS);
              setFilters(STRICT_EMPTY_FILTERS);
            }}
          >
            آزمایش حالت بدون نتیجه
          </Button>
        </div>

        <div className="mt-4">
          <FilterChipBar
            filters={filters}
            originalFilters={originFilters}
            resultCount={outcome.total}
            onRemoveChip={handleRemoveChip}
            onRestoreFilters={() => setFilters(originFilters)}
          />
        </div>

        {outcome.total === 0 && (
          <div className="mt-4">
            <EmptyResults
              suggestion={outcome.relaxSuggestion}
              onApplySuggestion={(next) => setFilters(next)}
              onClearAllFilters={() => setFilters({})}
            />
          </div>
        )}
      </Card>

      <Card padding="lg">
        <h2 className="text-base font-extrabold text-ink">
          راهنمای باز کردن محدودترین فیلتر
        </h2>
        <p className="mt-1 text-xs text-muted">
          پیشنهاد هوشمند حذف شرط یا اصلاح سقف بودجه بر اساس ارزان‌ترین آگهی موجود
        </p>

        <div className="mt-4">
          <EmptyResults
            suggestion={emptyOutcome.relaxSuggestion}
            onApplySuggestion={(next) => {
              setOriginFilters(STRICT_EMPTY_FILTERS);
              setFilters(next);
            }}
          />
        </div>
      </Card>
    </section>
  );
}
