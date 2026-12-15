import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Chip } from "./Chip";

describe("Chip", () => {
  it("invokes onClick in action mode", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Chip label="آگهی‌های هر دو رو نشون بده" onClick={onClick} />);
    await user.click(
      screen.getByRole("button", { name: "آگهی‌های هر دو رو نشون بده" }),
    );

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("invokes onRemove with an accessible Persian remove button in removable mode", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();

    render(<Chip variant="removable" label="بی‌رنگ" onRemove={onRemove} />);

    expect(screen.getByText("بی‌رنگ")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "حذف فیلتر بی‌رنگ" }));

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
