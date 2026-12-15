import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders Persian label text", () => {
    render(<Badge tone="divar">دیوار</Badge>);
    expect(screen.getByText("دیوار")).toBeInTheDocument();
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
