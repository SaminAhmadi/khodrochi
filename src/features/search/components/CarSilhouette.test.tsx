import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CarSilhouette } from "./CarSilhouette";

describe("CarSilhouette", () => {
  it("renders as aria-hidden decorative SVG by default with token-based tone", () => {
    const { container } = render(<CarSilhouette />);
    const svg = container.querySelector("svg");

    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("data-tone", "neutral");
    expect(svg).not.toHaveClass("-scale-x-100");
  });

  it("exposes an accessible img role when label is provided and supports mirrored + tone variants", () => {
    render(
      <CarSilhouette
        tone="blue"
        mirrored
        label="نمای جانبی خودرو در مسیر جستجو"
      />,
    );

    const img = screen.getByRole("img", {
      name: "نمای جانبی خودرو در مسیر جستجو",
    });
    expect(img).toHaveAttribute("data-tone", "blue");
    expect(img).not.toHaveAttribute("aria-hidden");
    expect(img).toHaveClass("-scale-x-100");
  });

  it("renders green and amber semantic tones without hardcoded hex colors", () => {
    const { container } = render(
      <div>
        <CarSilhouette tone="green" />
        <CarSilhouette tone="amber" />
      </div>,
    );

    expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });
});
