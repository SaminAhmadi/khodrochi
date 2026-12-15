import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Search } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { BusyRing } from "./BusyRing";
import { ModalSheet } from "./ModalSheet";
import { StateCard } from "./StateCard";
import { SuggestionTile } from "./SuggestionTile";

describe("BusyRing", () => {
  it("marks container busy when active", () => {
    const { container, rerender } = render(
      <BusyRing busy={false}>
        <input aria-label="پیام" />
      </BusyRing>,
    );

    const wrapper = container.firstElementChild;
    expect(wrapper).toHaveAttribute("data-busy", "false");
    expect(wrapper).not.toHaveAttribute("aria-busy");

    rerender(
      <BusyRing busy>
        <input aria-label="پیام" />
      </BusyRing>,
    );
    expect(wrapper).toHaveAttribute("data-busy", "true");
    expect(wrapper).toHaveAttribute("aria-busy", "true");
  });
});

describe("SuggestionTile", () => {
  it("renders category and prompt and calls onSelect on click", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <SuggestionTile
        category="پیدا کردن ماشین"
        prompt="اتومات بی‌رنگ زیر ۱ میلیارد تو تهران"
        icon={<Search className="h-4 w-4" />}
        onSelect={onSelect}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: /اتومات بی‌رنگ زیر ۱ میلیارد تو تهران/,
      }),
    );

    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe("StateCard", () => {
  it("renders an accessible alert and triggers retry action on error", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <StateCard
        variant="error"
        title="ارتباط با سرور برقرار نشد"
        description="پاسخی از سرویس هوشمند دریافت نشد. دوباره تلاش کن."
        actionLabel="تلاش دوباره"
        onAction={onRetry}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "ارتباط با سرور برقرار نشد",
    );
    await user.click(screen.getByRole("button", { name: "تلاش دوباره" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("ModalSheet", () => {
  it("does not render when closed and closes on Escape or close button when open", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    const { rerender } = render(
      <ModalSheet open={false} onClose={onClose} title="کارشناسی سه‌بعدی">
        <p>محتوای نمونه</p>
      </ModalSheet>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <ModalSheet
        open
        onClose={onClose}
        title="کارشناسی سه‌بعدی"
        closeLabel="بستن پنجره"
      >
        <p>محتوای نمونه</p>
      </ModalSheet>,
    );

    expect(
      screen.getByRole("dialog", { name: "کارشناسی سه‌بعدی" }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "بستن پنجره" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
