import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("fires onClick when enabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button onClick={onClick}>ارسال</Button>);
    await user.click(screen.getByRole("button", { name: "ارسال" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("disables interaction and sets aria-busy while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button loading onClick={onClick}>
        در حال ارسال
      </Button>,
    );

    const button = screen.getByRole("button", { name: "در حال ارسال" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("reflects pressed toggle state for sketch buttons", () => {
    render(
      <Button variant="sketch" pressed>
        نمای فنی
      </Button>,
    );

    expect(screen.getByRole("button", { name: "نمای فنی" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("renders the destructive danger variant as an enabled button", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button variant="danger" onClick={onClick}>
        حذف گفتگو
      </Button>,
    );

    const button = screen.getByRole("button", { name: "حذف گفتگو" });
    expect(button).toBeEnabled();
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
