import { StateCard } from "@/components/ui/molecules/StateCard";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import type { RelaxSuggestion } from "@/lib/filters/relaxSuggestion";
import { toPersianDigits } from "@/lib/format/persian";

export type EmptyResultsProps = {
  suggestion: RelaxSuggestion | null;
  onApplySuggestion?: (nextFilters: SearchFilterCriteria) => void;
  onClearAllFilters?: () => void;
  className?: string;
};

const EMPTY_TITLE = "خودرویی با این ترکیب فیلتر پیدا نشد";
const FALLBACK_DESCRIPTION =
  "هیچ آگهی‌ای با همه شرط‌های فعلی هم‌خوانی نداره. می‌تونی فیلترها رو بازتر کنی تا گزینه‌های نزدیک نمایش داده بشن.";
const CLEAR_ALL_LABEL = "حذف همه فیلترها";

/**
 * Empty search state naming the specific filter(s) or budget threshold to relax
 * so buyers can recover in one tap without retyping (PRD FR-25).
 */
export function EmptyResults({
  suggestion,
  onApplySuggestion,
  onClearAllFilters,
  className,
}: EmptyResultsProps) {
  if (suggestion !== null) {
    const canApply = typeof onApplySuggestion === "function";

    return (
      <StateCard
        variant="empty"
        title={EMPTY_TITLE}
        description={toPersianDigits(suggestion.message)}
        actionLabel={
          canApply ? toPersianDigits(suggestion.actionLabel) : undefined
        }
        onAction={
          canApply ? () => onApplySuggestion(suggestion.nextFilters) : undefined
        }
        className={className}
      />
    );
  }

  return (
    <StateCard
      variant="empty"
      title={EMPTY_TITLE}
      description={FALLBACK_DESCRIPTION}
      actionLabel={onClearAllFilters ? CLEAR_ALL_LABEL : undefined}
      onAction={onClearAllFilters}
      className={className}
    />
  );
}
