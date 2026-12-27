import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Car } from "@/lib/schemas/car.schema";
import {
  CAR_CARD_GAP_PX,
  CAR_CARD_WIDTH_PX,
} from "./CarCard";
import { CarCarousel, type CarCarouselItem } from "./CarCarousel";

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

function makeItem(id: string, model: string, source: Car["source"]): CarCarouselItem {
  return {
    car: {
      id,
      source,
      brand: "ایران‌خودرو",
      model,
      year: 1403,
      mileageKm: 32_000,
      priceToman: 3_400_000_000,
      city: "تهران",
      gearbox: "automatic",
      bodyPaint: CLEAN_PANELS,
      postedAt: "2026-12-18T10:00:00.000Z",
    },
    matchReason: "بی‌رنگ · در محدوده بودجه",
  };
}

const SAMPLE_ITEMS: CarCarouselItem[] = [
  makeItem("c1", "تارا", "divar"),
  makeItem("c2", "دنا پلاس", "bama"),
  makeItem("c3", "پژو ۲۰۷", "sheypoor"),
];

const EXPECTED_STEP = CAR_CARD_WIDTH_PX + CAR_CARD_GAP_PX;

describe("CarCarousel", () => {
  afterEach(() => {
    Reflect.deleteProperty(window, "matchMedia");
    vi.restoreAllMocks();
  });

  it("renders loading skeletons inside an aria-busy status container", () => {
    const { container } = render(
      <CarCarousel items={[]} loading skeletonCount={4} />,
    );

    const status = screen.getByRole("status", {
      name: "در حال بارگذاری خودروها",
    });
    expect(status).toHaveAttribute("aria-busy", "true");
    // 4 outer CarCardSkeleton wrappers directly inside the flex track
    const skeletonCards = container.querySelectorAll(
      '[role="status"] > div > div[aria-hidden="true"]',
    );
    expect(skeletonCards).toHaveLength(4);
  });

  it("returns null when not loading and items is empty, and hides step buttons for a single item", () => {
    const { container, rerender } = render(<CarCarousel items={[]} />);
    expect(container.firstChild).toBeNull();

    rerender(<CarCarousel items={[SAMPLE_ITEMS[0]]} />);
    expect(screen.getByRole("article", { name: "تارا" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "خودروی بعدی" }),
    ).not.toBeInTheDocument();
  });

  it("exposes a focusable scroll region and scrolls in RTL via keyboard keys and 44px step buttons", () => {
    render(<CarCarousel items={SAMPLE_ITEMS} />);

    const region = screen.getByRole("region", {
      name: "فهرست خودروهای یافت‌شده",
    });
    expect(region).toHaveAttribute("tabIndex", "0");
    expect(screen.getAllByRole("article")).toHaveLength(3);

    const scrollByMock = vi.fn();
    const scrollToMock = vi.fn();
    Object.defineProperty(region, "scrollWidth", {
      value: 800,
      configurable: true,
    });
    Object.defineProperty(region, "scrollBy", {
      value: scrollByMock,
      configurable: true,
    });
    Object.defineProperty(region, "scrollTo", {
      value: scrollToMock,
      configurable: true,
    });

    // RTL keyboard navigation: ArrowLeft advances (-step), ArrowRight goes back (+step)
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(scrollByMock).toHaveBeenLastCalledWith({
      left: -EXPECTED_STEP,
      behavior: "smooth",
    });

    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(scrollByMock).toHaveBeenLastCalledWith({
      left: EXPECTED_STEP,
      behavior: "smooth",
    });

    fireEvent.keyDown(region, { key: "Home" });
    expect(scrollToMock).toHaveBeenLastCalledWith({
      left: 0,
      behavior: "smooth",
    });

    fireEvent.keyDown(region, { key: "End" });
    expect(scrollToMock).toHaveBeenLastCalledWith({
      left: -800,
      behavior: "smooth",
    });

    // Step buttons (44x44 icon buttons)
    const nextButton = screen.getByRole("button", { name: "خودروی بعدی" });
    const prevButton = screen.getByRole("button", { name: "خودروی قبلی" });
    expect(nextButton).toHaveClass("h-11", "w-11");
    expect(prevButton).toHaveClass("h-11", "w-11");

    fireEvent.click(nextButton);
    expect(scrollByMock).toHaveBeenLastCalledWith({
      left: -EXPECTED_STEP,
      behavior: "smooth",
    });

    fireEvent.click(prevButton);
    expect(scrollByMock).toHaveBeenLastCalledWith({
      left: EXPECTED_STEP,
      behavior: "smooth",
    });
  });

  it("uses instant 'auto' scroll behavior under prefers-reduced-motion and falls back to scrollLeft when scrollBy is absent", () => {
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

    render(<CarCarousel items={SAMPLE_ITEMS} />);
    const region = screen.getByRole("region", {
      name: "فهرست خودروهای یافت‌شده",
    });

    const scrollByMock = vi.fn();
    Object.defineProperty(region, "scrollBy", {
      value: scrollByMock,
      configurable: true,
    });

    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(scrollByMock).toHaveBeenCalledWith({
      left: -EXPECTED_STEP,
      behavior: "auto",
    });

    // Fallback path when scrollBy/scrollTo are undefined (e.g. minimal DOM environments)
    Object.defineProperty(region, "scrollBy", {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(region, "scrollTo", {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(region, "scrollWidth", {
      value: 900,
      configurable: true,
    });

    region.scrollLeft = 0;
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(region.scrollLeft).toBe(-EXPECTED_STEP);

    fireEvent.keyDown(region, { key: "End" });
    expect(region.scrollLeft).toBe(-900);
  });
});
