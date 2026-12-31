import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CarRepository } from "@/data/repositories/carRepository";
import type { Car } from "@/lib/schemas/car.schema";
import {
  NO_MATCH_FILTERS,
  SEARCH_TEST_CARS,
  SEARCH_TEST_REFERENCE_DATE,
  TEHRAN_CLEAN_AUTO_FILTERS,
} from "../testFixtures";
import { SearchResultBlock } from "./SearchResultBlock";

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

describe("SearchResultBlock", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows tracker, summary, and skeletons while loading, then the matching cards", async () => {
    let resolveList: (cars: readonly Car[]) => void = () => {};
    const repository: CarRepository = {
      list: () =>
        new Promise<readonly Car[]>((resolve) => {
          resolveList = resolve;
        }),
      getById: () => Promise.resolve(null),
    };

    render(
      <SearchResultBlock
        originalFilters={TEHRAN_CLEAN_AUTO_FILTERS}
        repository={repository}
        referenceDate={SEARCH_TEST_REFERENCE_DATE}
        animateRoad={false}
        summary={<p>خلاصه نمونه دستیار</p>}
      />,
    );

    const section = screen.getByRole("region", { name: "نتایج جستجوی خودرو" });
    expect(section).toHaveAttribute("aria-busy", "true");
    expect(
      screen.getByRole("status", { name: "در حال بارگذاری خودروها" }),
    ).toBeInTheDocument();
    expect(screen.getByText("خلاصه نمونه دستیار")).toBeInTheDocument();

    act(() => resolveList(SEARCH_TEST_CARS));

    expect(
      await screen.findByRole("article", { name: "تارا" }),
    ).toBeInTheDocument();
    expect(section).not.toHaveAttribute("aria-busy");
    expect(screen.getByText("۱ نتیجه")).toBeInTheDocument();
    expect(screen.getByText("جستجو کامل شد")).toBeInTheDocument();
  });

  it("removes and restores chips client-side with zero repository or fetch calls (E4)", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const { repository, list } = createRepository();

    render(
      <SearchResultBlock
        originalFilters={TEHRAN_CLEAN_AUTO_FILTERS}
        repository={repository}
        referenceDate={SEARCH_TEST_REFERENCE_DATE}
        animateRoad={false}
      />,
    );
    await screen.findByRole("article", { name: "تارا" });

    await user.click(screen.getByRole("button", { name: "حذف فیلتر تهران" }));
    expect(
      await screen.findByRole("article", { name: "شاهین" }),
    ).toBeInTheDocument();
    expect(screen.getByText("۲ نتیجه")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "بازگردانی فیلترها" }));
    expect(
      screen.queryByRole("article", { name: "شاهین" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("۱ نتیجه")).toBeInTheDocument();

    expect(list).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("names the filter to relax when nothing matches and applies it in one tap (FR-25)", async () => {
    const user = userEvent.setup();
    const { repository, list } = createRepository();

    render(
      <SearchResultBlock
        originalFilters={NO_MATCH_FILTERS}
        repository={repository}
        referenceDate={SEARCH_TEST_REFERENCE_DATE}
        animateRoad={false}
      />,
    );

    expect(
      await screen.findByText("خودرویی با این ترکیب فیلتر پیدا نشد"),
    ).toBeInTheDocument();
    expect(screen.getByText("۰ نتیجه")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "برداشتن فیلتر دنده‌ای" }),
    );

    expect(await screen.findAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("article", { name: "تارا" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "بازگردانی فیلترها" }),
    ).toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(1);
  });

  it("shows a retryable error card when the dataset fails to load and recovers on retry", async () => {
    const user = userEvent.setup();
    const { repository, list } = createRepository();
    list.mockRejectedValueOnce(new Error("chunk failed"));

    render(
      <SearchResultBlock
        originalFilters={TEHRAN_CLEAN_AUTO_FILTERS}
        repository={repository}
        referenceDate={SEARCH_TEST_REFERENCE_DATE}
        animateRoad={false}
      />,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "بارگذاری آگهی‌ها ناموفق بود",
    );

    await user.click(screen.getByRole("button", { name: "تلاش دوباره" }));

    expect(
      await screen.findByRole("article", { name: "تارا" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
  });
});
