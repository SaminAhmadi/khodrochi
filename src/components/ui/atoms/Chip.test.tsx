import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Chip } from "./Chip";

describe("Chip", () => {
  it("invokes onClick in action mode with >= 44px touch target classes and forwards buttonRef", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();

    render(
      <Chip label="آگهی‌های هر دو رو نشون بده" onClick={onClick} ref={ref} />,
    );
    const button = screen.getByRole("button", {
      name: "آگهی‌های هر دو رو نشون بده",
    });
    expect(button).toHaveClass("min-h-11", "min-w-11");
    expect(ref.current).toBe(button);

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("invokes onRemove with an accessible >= 44px Persian button and forwards buttonRef in removable mode", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const ref = createRef<HTMLButtonElement>();

    render(
      <Chip
        variant="removable"
        label="بی‌رنگ"
        onRemove={onRemove}
        ref={ref}
      />,
    );

    expect(screen.getByText("بی‌رنگ")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "حذف فیلتر بی‌رنگ" });
    expect(button).toHaveClass("min-h-11", "min-w-11");
    expect(ref.current).toBe(button);

    await user.click(button);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("renders a caution note without a button in caution mode", () => {
    render(
      <Chip
        variant="caution"
        label="قیمت غیرعادی پایینه — قبل از بیعانه کارشناسی بگیر"
      />,
    );

    expect(screen.getByRole("note")).toHaveTextContent(
      "قیمت غیرعادی پایینه — قبل از بیعانه کارشناسی بگیر",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
