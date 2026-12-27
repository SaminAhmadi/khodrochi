import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import {
  removeFilterChip,
  type FilterChipId,
} from "@/lib/filters/describeFilters";
import { FilterChipBar } from "./FilterChipBar";

const ALL_EIGHT_FILTERS: SearchFilterCriteria = {
  brand: "ایران‌خودرو",
  model: "تارا",
  city: "تهران",
  gearbox: "automatic",
  bodyCondition: "clean",
  maxPriceToman: 4_000_000_000,
  minYear: 1402,
  maxMileageKm: 50_000,
};

function ControlledChipBar({
  initial,
  count = 4,
}: {
  initial: SearchFilterCriteria;
  count?: number;
}) {
  const [filters, setFilters] = useState<SearchFilterCriteria>(initial);

  return (
    <FilterChipBar
      filters={filters}
      originalFilters={initial}
      resultCount={count}
      onRemoveChip={(chipId: FilterChipId) =>
        setFilters((prev) => removeFilterChip(prev, chipId))
      }
      onRestoreFilters={() => setFilters(initial)}
    />
  );
}

describe("FilterChipBar", () => {
  it("returns null when there are no active chips and filters match originalFilters", () => {
    const { container } = render(
      <FilterChipBar
        filters={{}}
        originalFilters={{}}
        resultCount={170}
        onRemoveChip={vi.fn()}
        onRestoreFilters={vi.fn()}
      />,
    );

    expect(container.firstChild).toBeNull();
  });

  it("renders all 8 filter chip types with Persian labels, >= 44px targets, and live Persian result count", () => {
    render(
      <FilterChipBar
        filters={ALL_EIGHT_FILTERS}
        originalFilters={ALL_EIGHT_FILTERS}
        resultCount={12}
        onRemoveChip={vi.fn()}
        onRestoreFilters={vi.fn()}
      />,
    );

    const group = screen.getByRole("group", { name: "فیلترهای فعال جستجو" });
    expect(group).toBeInTheDocument();

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(8);
    for (const button of buttons) {
      expect(button).toHaveClass("min-h-11", "min-w-11");
    }

    expect(screen.getByText("۱۲ نتیجه")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "بازگردانی فیلترها" }),
    ).not.toBeInTheDocument();
  });

  it("moves focus to the next chip, previous chip, restore button when empty, and first chip on restore (Decision 0017)", async () => {
    const user = userEvent.setup();
    render(
      <ControlledChipBar
        initial={{
          city: "تهران",
          gearbox: "automatic",
          bodyCondition: "clean",
        }}
      />,
    );

    // Initial chips in canonical order: تهران, اتومات, بی‌رنگ
    const removeGearbox = screen.getByRole("button", {
      name: "حذف فیلتر اتومات",
    });
    await user.click(removeGearbox);

    // Removing middle chip (index 1) focuses the chip now at index 1 ("بی‌رنگ")
    const removeBody = screen.getByRole("button", { name: "حذف فیلتر بی‌رنگ" });
    expect(removeBody).toHaveFocus();
    expect(
      screen.getByRole("button", { name: "بازگردانی فیلترها" }),
    ).toHaveClass("min-h-11");

    // Removing the last chip ("بی‌رنگ", index 1) focuses the remaining previous chip ("تهران", index 0)
    await user.click(removeBody);
    const removeCity = screen.getByRole("button", { name: "حذف فیلتر تهران" });
    expect(removeCity).toHaveFocus();

    // Removing the final remaining chip moves focus to «بازگردانی فیلترها»
    await user.click(removeCity);
    const restoreButton = screen.getByRole("button", {
      name: "بازگردانی فیلترها",
    });
    expect(restoreButton).toHaveFocus();

    // Clicking «بازگردانی فیلترها» restores all 3 chips and moves focus to the first chip ("تهران")
    await user.click(restoreButton);
    expect(
      screen.queryByRole("button", { name: "بازگردانی فیلترها" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "حذف فیلتر تهران" }),
    ).toHaveFocus();
  });
});
