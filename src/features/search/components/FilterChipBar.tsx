"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import {
  Calendar,
  CarFront,
  Gauge,
  MapPin,
  RotateCcw,
  Settings,
  ShieldCheck,
  Tag,
  Wallet,
} from "lucide-react";
import { Chip } from "@/components/ui/atoms/Chip";
import { cn } from "@/lib/cn";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import {
  describeFilterChips,
  hasFiltersChanged,
  type FilterChipIcon,
  type FilterChipId,
} from "@/lib/filters/describeFilters";
import { toPersianDigits } from "@/lib/format/persian";

export type FilterChipBarProps = {
  filters: SearchFilterCriteria;
  originalFilters: SearchFilterCriteria;
  resultCount: number;
  onRemoveChip: (chipId: FilterChipId) => void;
  onRestoreFilters: () => void;
  disabled?: boolean;
  className?: string;
};

type PendingFocusTarget =
  | { readonly type: "after-remove"; readonly index: number }
  | { readonly type: "first-chip" };

function renderChipIcon(icon: FilterChipIcon): ReactNode {
  const iconClass = "h-3.5 w-3.5";
  switch (icon) {
    case "brand":
      return <Tag className={iconClass} />;
    case "model":
      return <CarFront className={iconClass} />;
    case "city":
      return <MapPin className={iconClass} />;
    case "gearbox":
      return <Settings className={iconClass} />;
    case "body":
      return <ShieldCheck className={iconClass} />;
    case "price":
      return <Wallet className={iconClass} />;
    case "year":
      return <Calendar className={iconClass} />;
    case "mileage":
      return <Gauge className={iconClass} />;
  }
}

/**
 * Removable & restorable filter chip bar with live Persian result count
 * (PRD FR-22, Decision 0017). Preserves keyboard focus seamlessly when chips
 * are removed or restored without making any network/LLM requests.
 */
export function FilterChipBar({
  filters,
  originalFilters,
  resultCount,
  onRemoveChip,
  onRestoreFilters,
  disabled = false,
  className,
}: FilterChipBarProps) {
  const chips = useMemo(() => describeFilterChips(filters), [filters]);
  const isModified = useMemo(
    () => hasFiltersChanged(filters, originalFilters),
    [filters, originalFilters],
  );
  const chipIdsKey = chips.map((chip) => chip.id).join(",");

  const chipRefs = useRef<Map<FilterChipId, HTMLButtonElement>>(new Map());
  const restoreButtonRef = useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = useRef<PendingFocusTarget | null>(null);

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;

    if (pending.type === "after-remove") {
      if (chips.length > 0) {
        const targetIndex = Math.min(pending.index, chips.length - 1);
        chipRefs.current.get(chips[targetIndex].id)?.focus();
      } else if (isModified) {
        restoreButtonRef.current?.focus();
      }
      return;
    }

    if (chips.length > 0) {
      chipRefs.current.get(chips[0].id)?.focus();
    }
  }, [chipIdsKey, chips, isModified]);

  if (chips.length === 0 && !isModified) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label="فیلترهای فعال جستجو"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {chips.map((chip, index) => (
        <Chip
          key={chip.id}
          variant="removable"
          label={chip.label}
          icon={renderChipIcon(chip.icon)}
          disabled={disabled}
          ref={(node) => {
            if (node) {
              chipRefs.current.set(chip.id, node);
            } else {
              chipRefs.current.delete(chip.id);
            }
          }}
          onRemove={() => {
            pendingFocusRef.current = { type: "after-remove", index };
            onRemoveChip(chip.id);
          }}
        />
      ))}

      {isModified && (
        <button
          ref={restoreButtonRef}
          type="button"
          disabled={disabled}
          onClick={() => {
            pendingFocusRef.current = { type: "first-chip" };
            onRestoreFilters();
          }}
          className={cn(
            "inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-full border border-transparent px-3.5 py-1.5 text-xs font-bold text-blue cursor-pointer select-none",
            "transition-[transform,background-color,color] duration-150 ease-glide",
            "hover:bg-blue-soft active:scale-[0.97]",
            "disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100",
          )}
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>بازگردانی فیلترها</span>
        </button>
      )}

      <span
        aria-live="polite"
        aria-atomic="true"
        className="ms-1 text-xs font-semibold text-muted tabular-nums"
      >
        {toPersianDigits(Math.max(0, resultCount))} نتیجه
      </span>
    </div>
  );
}
