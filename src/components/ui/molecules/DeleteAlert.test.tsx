import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DeleteAlert } from "./DeleteAlert";

describe("DeleteAlert", () => {
  it("stays hidden when closed and focuses the safe Cancel button on open", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    const { rerender } = render(
      <DeleteAlert open={false} onConfirm={onConfirm} onCancel={onCancel} />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <DeleteAlert
        open
        itemLabel="پژو ۲۰۷ اتومات زیر ۱ میلیارد"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    const dialog = screen.getByRole("dialog", { name: "حذف این گفتگو؟" });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAccessibleDescription(
      "این گفتگو و همه پیام‌های آن از این مرورگر پاک می‌شود و قابل بازگردانی نیست.",
    );
    expect(
      screen.getByText("«پژو ۲۰۷ اتومات زیر ۱ میلیارد»"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "انصراف" })).toHaveFocus();
  });

  it("calls onCancel without confirming when the user clicks Cancel or presses Escape", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    const { rerender } = render(
      <DeleteAlert open onConfirm={onConfirm} onCancel={onCancel} />,
    );

    await user.click(screen.getByRole("button", { name: "انصراف" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();

    rerender(
      <DeleteAlert open={false} onConfirm={onConfirm} onCancel={onCancel} />,
    );
    rerender(<DeleteAlert open onConfirm={onConfirm} onCancel={onCancel} />);

    await user.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("calls onConfirm exactly once when the user clicks Delete", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(<DeleteAlert open onConfirm={onConfirm} onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: "حذف گفتگو" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("dismisses via backdrop fallback only when press and release are both outside the dialog", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(<DeleteAlert open onConfirm={onConfirm} onCancel={onCancel} />);

    const dialog = screen.getByRole("dialog", { name: "حذف این گفتگو؟" });
    vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 100,
      right: 500,
      bottom: 300,
      width: 400,
      height: 200,
      x: 100,
      y: 100,
      toJSON: () => ({}),
    });

    const firePointer = (
      type: "pointerdown" | "pointerup",
      clientX: number,
      clientY: number,
    ) => {
      // jsdom lacks PointerEvent, so MouseEvent carries real button/clientX/clientY fields.
      fireEvent(
        dialog,
        new MouseEvent(type, { bubbles: true, button: 0, clientX, clientY }),
      );
    };

    // Drag starting inside and ending on backdrop must NOT dismiss.
    firePointer("pointerdown", 200, 150);
    firePointer("pointerup", 20, 20);
    expect(onCancel).not.toHaveBeenCalled();

    // Press and release outside the dialog bounds dismisses cleanly.
    firePointer("pointerdown", 20, 20);
    firePointer("pointerup", 25, 25);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
