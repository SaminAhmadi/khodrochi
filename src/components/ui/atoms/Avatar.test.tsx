import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AccountPlaceholder, BrandMark } from "./Avatar";

describe("BrandMark", () => {
  it("renders the decorative Steering-Chat inline SVG emblem without placeholder text", () => {
    const { container } = render(<BrandMark />);
    const wrapper = container.firstElementChild;
    const svg = container.querySelector("svg");

    expect(wrapper).toHaveAttribute("aria-hidden", "true");
    expect(wrapper?.textContent).toBe("");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("viewBox", "0 0 48 48");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg?.querySelectorAll("path")).toHaveLength(2);
    expect(svg?.querySelector("circle")).toBeInTheDocument();
  });

  it("applies token sizing classes for sm, md, and lg variants plus custom classes", () => {
    const { container: smContainer } = render(
      <BrandMark size="sm" className="mt-0.5" />,
    );
    expect(smContainer.firstElementChild?.className).toContain("h-8 w-8");
    expect(smContainer.firstElementChild?.className).toContain("mt-0.5");

    const { container: mdContainer } = render(<BrandMark size="md" />);
    expect(mdContainer.firstElementChild?.className).toContain("h-9 w-9");

    const { container: lgContainer } = render(<BrandMark size="lg" />);
    expect(lgContainer.firstElementChild?.className).toContain("h-11 w-11");
  });
});

describe("AccountPlaceholder", () => {
  it("exposes a Persian coming-soon accessible label by default", () => {
    render(<AccountPlaceholder />);
    const icon = screen.getByRole("img", { name: "حساب کاربری — به‌زودی" });
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute("title", "حساب کاربری — به‌زودی");
  });

  it("accepts a custom accessible label", () => {
    render(<AccountPlaceholder label="پروفایل کاربر" />);
    expect(
      screen.getByRole("img", { name: "پروفایل کاربر" }),
    ).toBeInTheDocument();
  });
});
