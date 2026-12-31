import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CarRepository } from "@/data/repositories/carRepository";
import { removeFilterChip } from "@/lib/filters/describeFilters";
import type { Car } from "@/lib/schemas/car.schema";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import {
  SEARCH_TEST_CARS,
  SEARCH_TEST_REFERENCE_DATE,
  TEHRAN_CLEAN_AUTO_FILTERS,
} from "../testFixtures";
import { useSearchResults } from "./useSearchResults";

function createRepository() {
  const list = vi.fn<() => Promise<readonly Car[]>>(() =>
    Promise.resolve(SEARCH_TEST_CARS),
  );
  const repository: CarRepository = {
    list,
    getById: vi.fn(() => Promise.resolve(null)),
  };
  return { repository, list };
}

describe("useSearchResults", () => {
  it("loads the dataset lazily once and derives outcome plus match reasons", async () => {
    const { repository, list } = createRepository();
    const { result } = renderHook(() =>
      useSearchResults({
        originalFilters: TEHRAN_CLEAN_AUTO_FILTERS,
        repository,
        referenceDate: SEARCH_TEST_REFERENCE_DATE,
      }),
    );

    expect(result.current.status).toBe("loading");
    expect(result.current.outcome).toBeNull();
    expect(result.current.carouselItems).toEqual([]);

    await waitFor(() => expect(result.current.status).toBe("ready"));

    expect(result.current.outcome?.total).toBe(1);
    expect(result.current.outcome?.perSourceCounts.divar).toBe(1);
    expect(result.current.carouselItems).toHaveLength(1);
    expect(result.current.carouselItems[0].car.id).toBe("t-tara");
    expect(result.current.carouselItems[0].matchReason).toContain("بی‌رنگ");
    expect(list).toHaveBeenCalledTimes(1);
  });

  it("re-filters in memory on remove, restore, replace, and clear without reloading (E4)", async () => {
    const { repository, list } = createRepository();
    const { result } = renderHook(() =>
      useSearchResults({
        originalFilters: TEHRAN_CLEAN_AUTO_FILTERS,
        repository,
        referenceDate: SEARCH_TEST_REFERENCE_DATE,
      }),
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => result.current.removeChip("city"));
    expect(result.current.filters.city).toBeUndefined();
    expect(result.current.outcome?.total).toBe(2);

    act(() => result.current.restoreFilters());
    expect(result.current.filters).toEqual(TEHRAN_CLEAN_AUTO_FILTERS);
    expect(result.current.outcome?.total).toBe(1);

    act(() => result.current.replaceFilters({ gearbox: "manual" }));
    expect(result.current.carouselItems.map((item) => item.car.id)).toEqual([
      "t-pride",
    ]);

    act(() => result.current.clearAllFilters());
    expect(result.current.outcome?.total).toBe(4);

    expect(list).toHaveBeenCalledTimes(1);
  });

  it("exposes an error state and recovers through retryLoad using the live clock", async () => {
    const { repository, list } = createRepository();
    list.mockRejectedValueOnce(new Error("chunk failed"));

    const { result } = renderHook(() =>
      useSearchResults({
        originalFilters: TEHRAN_CLEAN_AUTO_FILTERS,
        repository,
      }),
    );

    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.outcome).toBeNull();

    act(() => result.current.retryLoad());
    expect(result.current.status).toBe("loading");

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.outcome?.total).toBe(1);
    expect(list).toHaveBeenCalledTimes(2);
  });

  it("delegates edits to onFiltersChange and follows the controlled filters prop", async () => {
    const { repository } = createRepository();
    const onFiltersChange = vi.fn();

    const { result, rerender } = renderHook(
      ({ filters }: { filters: SearchFilterCriteria }) =>
        useSearchResults({
          originalFilters: TEHRAN_CLEAN_AUTO_FILTERS,
          filters,
          onFiltersChange,
          repository,
          referenceDate: SEARCH_TEST_REFERENCE_DATE,
        }),
      { initialProps: { filters: TEHRAN_CLEAN_AUTO_FILTERS } },
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));

    const withoutCity = removeFilterChip(TEHRAN_CLEAN_AUTO_FILTERS, "city");
    act(() => result.current.removeChip("city"));

    expect(onFiltersChange).toHaveBeenCalledWith(withoutCity);
    // Controlled: nothing changes until the owner passes the new filters back.
    expect(result.current.outcome?.total).toBe(1);

    rerender({ filters: withoutCity });
    expect(result.current.outcome?.total).toBe(2);
  });
});
