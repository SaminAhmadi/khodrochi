import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DealScoreRing } from "./DealScoreRing";

describe("DealScoreRing", () => {
  it("renders score in Persian digits and exposes good-deal verdict for scores >= 70", () => {
    render(<DealScoreRing score={86} />);

    expect(
      screen.getByRole("img", { name: "امتیاز ارزش خرید ۸۶ از ۱۰۰ — معامله خوب" }),
    ).toBeInTheDocument();
    expect(screen.getByText("۸۶")).toBeInTheDocument();
  });

  it("clamps out-of-range scores between 0 and 100", () => {
    const { rerender } = render(<DealScoreRing score={142} />);
    expect(screen.getByText("۱۰۰")).toBeInTheDocument();

    rerender(<DealScoreRing score={-10} />);
    expect(screen.getByText("۰")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "امتیاز ارزش خرید ۰ از ۱۰۰ — نیازمند بررسی",
      }),
    ).toBeInTheDocument();
  });

  it("labels mid-range scores (40-69) as fair", () => {
    render(<DealScoreRing score={62} />);
    expect(
      screen.getByRole("img", { name: "امتیاز ارزش خرید ۶۲ از ۱۰۰ — منصفانه" }),
    ).toBeInTheDocument();
  });
});
