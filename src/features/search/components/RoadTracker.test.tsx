import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PerSourceCounts } from "@/lib/filters/applyFilters";
import { buildRoadTrackerSummary, RoadTracker } from "./RoadTracker";

const SAMPLE_COUNTS: PerSourceCounts = {
  divar: 12,
  bama: 8,
  sheypoor: 5,
  khodro45: 4,
};

describe("buildRoadTrackerSummary", () => {
  it("formats total and per-platform breakdown in canonical Persian order (E5)", () => {
    expect(buildRoadTrackerSummary(SAMPLE_COUNTS)).toBe(
      "جستجو کامل شد: در مجموع ۲۹ آگهی هم‌خوان پیدا شد — دیوار ۱۲، باما ۸، شیپور ۵، خودرو ۴۵ ۴.",
    );
  });
});

describe("RoadTracker", () => {
  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(window, "matchMedia");
    vi.restoreAllMocks();
  });

  it("renders static completed counts immediately when animate={false} with zero hardcoded hex (E5)", () => {
    const { container } = render(
      <RoadTracker counts={SAMPLE_COUNTS} animate={false} />,
    );

    expect(screen.getByText("جستجو کامل شد")).toBeInTheDocument();
    expect(screen.getByText("۲۹")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "جستجو کامل شد: در مجموع ۲۹ آگهی هم‌خوان پیدا شد — دیوار ۱۲، باما ۸، شیپور ۵، خودرو ۴۵ ۴.",
    );

    expect(
      container.querySelector('[data-station-label="divar"]'),
    ).toHaveTextContent("دیوار۱۲");
    expect(
      container.querySelector('[data-station-label="bama"]'),
    ).toHaveTextContent("باما۸");
    expect(
      container.querySelector('[data-station-label="sheypoor"]'),
    ).toHaveTextContent("شیپور۵");
    expect(
      container.querySelector('[data-station-label="khodro45"]'),
    ).toHaveTextContent("خودرو ۴۵۴");

    for (const id of ["divar", "bama", "sheypoor", "khodro45"]) {
      expect(
        container.querySelector(`[data-station="${id}"]`),
      ).toHaveAttribute("data-visited", "true");
    }

    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });

  it("shows loading state with unvisited stations and polite in-progress announcement", () => {
    const { container } = render(
      <RoadTracker counts={SAMPLE_COUNTS} loading />,
    );

    expect(
      screen.getByText(
        "در حال بررسی آگهی‌های دیوار، باما، شیپور و خودرو ۴۵…",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "در حال جستجوی آگهی‌ها در دیوار، باما، شیپور و خودرو ۴۵",
    );

    for (const id of ["divar", "bama", "sheypoor", "khodro45"]) {
      expect(
        container.querySelector(`[data-station="${id}"]`),
      ).toHaveAttribute("data-visited", "false");
      expect(
        container.querySelector(`[data-station-label="${id}"]`),
      ).toHaveTextContent("–");
    }
  });

  it("drives step-by-step across all 4 stations, ticks counts, and updates instantly on subsequent count changes", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();

    const { container, rerender } = render(
      <RoadTracker
        counts={{ ...SAMPLE_COUNTS, khodro45: 0 }}
        animate
        onAnimationComplete={onComplete}
      />,
    );

    // Initially at step 0 before first station
    expect(
      container.querySelector('[data-station="divar"]'),
    ).toHaveAttribute("data-visited", "false");

    // Advance past step 0 -> station 1 (divar: 80ms)
    act(() => {
      vi.advanceTimersByTime(90);
    });
    expect(
      container.querySelector('[data-station="divar"]'),
    ).toHaveAttribute("data-visited", "true");
    expect(
      container.querySelector('[data-station="bama"]'),
    ).toHaveAttribute("data-visited", "false");

    // Advance through remaining stations + tick-up completion (~1.3s total)
    act(() => {
      vi.advanceTimersByTime(1500);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByText("جستجو کامل شد")).toBeInTheDocument();
    expect(screen.getByText("۲۵")).toBeInTheDocument();
    expect(
      container.querySelector('[data-station-label="divar"]'),
    ).toHaveTextContent("دیوار۱۲");
    expect(
      container.querySelector('[data-station-label="khodro45"]'),
    ).toHaveTextContent("خودرو ۴۵۰");

    // Client-side filter change updates counts immediately without re-running animation
    rerender(
      <RoadTracker
        counts={{ divar: 20, bama: 14, sheypoor: 9, khodro45: 7 }}
        animate
      />,
    );
    expect(screen.getByText("۵۰")).toBeInTheDocument();
    expect(
      container.querySelector('[data-station-label="divar"]'),
    ).toHaveTextContent("دیوار۲۰");
    expect(
      container.querySelector('[data-station-label="khodro45"]'),
    ).toHaveTextContent("خودرو ۴۵۷");
  });

  it("skips animation automatically when prefers-reduced-motion: reduce is active", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation(
        (query: string) =>
          ({
            matches: query === "(prefers-reduced-motion: reduce)",
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList,
      ),
    });

    const { container } = render(<RoadTracker counts={SAMPLE_COUNTS} animate />);

    expect(screen.getByText("جستجو کامل شد")).toBeInTheDocument();
    expect(screen.getByText("۲۹")).toBeInTheDocument();
    expect(
      container.querySelector('[data-station="khodro45"]'),
    ).toHaveAttribute("data-visited", "true");
  });
});
