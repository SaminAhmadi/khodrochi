import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { RelaxSuggestion } from "@/lib/filters/relaxSuggestion";
import { EmptyResults } from "./EmptyResults";

const BUDGET_SUGGESTION: RelaxSuggestion = {
  chips: [
    {
      id: "price",
      keys: ["minPriceToman", "maxPriceToman"],
      icon: "price",
      label: "تا ۲ میلیارد",
    },
  ],
  unlockedCount: 6,
  nextFilters: { city: "تهران", gearbox: "automatic" },
  cheapestPriceToman: 2_820_000_000,
  message: "ارزان‌ترین گزینه با بقیه شرط‌هات ۲٫۸۲ میلیارد است (۶ آگهی).",
  actionLabel: "برداشتن فیلتر تا ۲ میلیارد",
};

describe("EmptyResults", () => {
  it("renders the specific RelaxSuggestion message and invokes onApplySuggestion with nextFilters (FR-25)", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();

    render(
      <EmptyResults
        suggestion={BUDGET_SUGGESTION}
        onApplySuggestion={onApply}
      />,
    );

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(
      screen.getByText("خودرویی با این ترکیب فیلتر پیدا نشد"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "ارزان‌ترین گزینه با بقیه شرط‌هات ۲٫۸۲ میلیارد است (۶ آگهی).",
      ),
    ).toBeInTheDocument();

    const cta = screen.getByRole("button", {
      name: "برداشتن فیلتر تا ۲ میلیارد",
    });
    expect(cta).toHaveClass("min-h-11");
    await user.click(cta);

    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith({
      city: "تهران",
      gearbox: "automatic",
    });
  });

  it("omits the CTA button when suggestion is present without onApplySuggestion", () => {
    render(<EmptyResults suggestion={BUDGET_SUGGESTION} />);

    expect(
      screen.getByText(
        "ارزان‌ترین گزینه با بقیه شرط‌هات ۲٫۸۲ میلیارد است (۶ آگهی).",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders fallback guidance when suggestion is null and supports optional onClearAllFilters CTA", async () => {
    const user = userEvent.setup();
    const onClearAll = vi.fn();

    const { rerender } = render(<EmptyResults suggestion={null} />);
    expect(
      screen.getByText(/هیچ آگهی‌ای با همه شرط‌های فعلی هم‌خوانی نداره/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(
      <EmptyResults suggestion={null} onClearAllFilters={onClearAll} />,
    );
    const clearButton = screen.getByRole("button", {
      name: "حذف همه فیلترها",
    });
    await user.click(clearButton);
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });
});
