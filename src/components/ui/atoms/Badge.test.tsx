import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders Persian label text", () => {
    render(<Badge tone="divar">دیوار</Badge>);
    expect(screen.getByText("دیوار")).toBeInTheDocument();
  });

  it("renders khodro45 platform badge with solid platform styling by default", () => {
    render(<Badge tone="khodro45">خودرو ۴۵</Badge>);
    const badge = screen.getByText("خودرو ۴۵");
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain("bg-khodro45");
  });

  it("renders an optional status dot without exposing it to screen readers", () => {
    const { container } = render(
      <Badge tone="green" dot>
        بی‌رنگ
      </Badge>,
    );

    expect(screen.getByText("بی‌رنگ")).toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });
});
