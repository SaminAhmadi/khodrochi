import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Car } from "@/lib/schemas/car.schema";
import { CarCard, CarCardSkeleton, formatCarTitle } from "./CarCard";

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

const SAMPLE_CLEAN_CAR: Car = {
  id: "car-test-1",
  source: "divar",
  brand: "ام‌وی‌ام",
  model: "X22 پرو",
  trim: "اکسلنت",
  year: 1403,
  mileageKm: 28500,
  priceToman: 3_480_000_000,
  city: "تهران",
  gearbox: "automatic",
  bodyPaint: CLEAN_PANELS,
  postedAt: "2026-12-18T10:00:00.000Z",
};

describe("formatCarTitle", () => {
  it("converts ASCII digits in Latin-prefixed models to Persian digits and appends optional trim", () => {
    expect(formatCarTitle({ model: "X22 پرو", trim: "اکسلنت" })).toBe(
      "X۲۲ پرو اکسلنت",
    );
    expect(formatCarTitle({ model: "هایما S7" })).toBe("هایما S۷");
  });
});

describe("CarCard", () => {
  it("renders all FR-23 fields in Persian digits with green clean-body styling and zero hardcoded hex", () => {
    const { container } = render(
      <CarCard
        car={SAMPLE_CLEAN_CAR}
        matchReason="بی‌رنگ · ۵۲۰ میلیون زیر سقف بودجه"
      />,
    );

    const card = screen.getByRole("article", { name: "X۲۲ پرو اکسلنت" });
    expect(card).toBeInTheDocument();

    expect(screen.getByText("دیوار")).toBeInTheDocument();
    expect(screen.getByText("۱۴۰۳ • ۲۸٫۵ هزار کیلومتر")).toBeInTheDocument();
    expect(screen.getByText("تهران • اتومات")).toBeInTheDocument();
    expect(screen.getByText("۳٫۴۸")).toBeInTheDocument();
    expect(screen.getByText("میلیارد تومان")).toBeInTheDocument();
    expect(
      screen.getByText("بی‌رنگ · ۵۲۰ میلیون زیر سقف بودجه"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "وضعیت بدنه: کاملاً بی‌رنگ و فابریک",
      }),
    ).toBeInTheDocument();

    // No ASCII digits should appear anywhere in visible card text.
    expect(card.textContent).not.toMatch(/[0-9]/);
    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
    expect(
      container.querySelector('svg[data-tone="green"]'),
    ).not.toBeNull();
  });

  it("renders amber visual tone, manual gearbox, million-band price, and khodro45 source for painted cars", () => {
    const paintedCar: Car = {
      ...SAMPLE_CLEAN_CAR,
      id: "car-test-2",
      source: "khodro45",
      brand: "سایپا",
      model: "پراید ۱۳۱",
      trim: undefined,
      year: 1398,
      mileageKm: 0,
      priceToman: 940_000_000,
      city: "اصفهان",
      gearbox: "manual",
      bodyPaint: {
        ...CLEAN_PANELS,
        hood: "painted",
        rr: "replaced",
      },
    };

    const { container } = render(
      <CarCard car={paintedCar} matchReason="در محدوده بودجه · صفر کیلومتر" />,
    );

    expect(
      screen.getByRole("article", { name: "پراید ۱۳۱" }),
    ).toBeInTheDocument();
    expect(screen.getByText("خودرو ۴۵")).toBeInTheDocument();
    expect(screen.getByText("۱۳۹۸ • صفر کیلومتر")).toBeInTheDocument();
    expect(screen.getByText("اصفهان • دنده‌ای")).toBeInTheDocument();
    expect(screen.getByText("۹۴۰")).toBeInTheDocument();
    expect(screen.getByText("میلیون تومان")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "وضعیت بدنه: کاپوت رنگ‌شده، گلگیر عقب راست تعویضی",
      }),
    ).toBeInTheDocument();
    expect(
      container.querySelector('svg[data-tone="amber"]'),
    ).not.toBeNull();
  });

  it("handles sub-thousand edge prices and renders geometry-matched CarCardSkeleton as aria-hidden", () => {
    const { container } = render(
      <div>
        <CarCard
          car={{ ...SAMPLE_CLEAN_CAR, id: "car-zero", priceToman: 500 }}
          matchReason="بی‌رنگ"
        />
        <CarCard
          car={{ ...SAMPLE_CLEAN_CAR, id: "car-nan", priceToman: Number.NaN }}
          matchReason="بی‌رنگ"
        />
        <CarCardSkeleton />
      </div>,
    );

    expect(screen.getByText("۵۰۰")).toBeInTheDocument();
    expect(screen.getByText("تومان")).toBeInTheDocument();
    expect(screen.getByText("نامشخص")).toBeInTheDocument();

    const skeletons = container.querySelectorAll('[aria-hidden="true"]');
    expect(skeletons.length).toBeGreaterThan(0);
  });
});
