import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SuggestionTileProps = {
  category: string;
  prompt: string;
  icon: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  className?: string;
};

export function SuggestionTile({
  category,
  prompt,
  icon,
  onSelect,
  disabled = false,
  className,
}: SuggestionTileProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "group flex w-full items-start gap-3 rounded-md border border-line bg-card p-3.5 text-start cursor-pointer",
        "transition-[transform,border-color,box-shadow] duration-200 ease-glide",
        "hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md active:scale-[0.98]",
        "disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-paper text-blue transition-colors duration-200 group-hover:bg-blue-soft"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-muted">
          {category}
        </span>
        <span className="mt-0.5 block text-sm font-bold leading-snug text-ink">
          {prompt}
        </span>
      </span>
    </button>
  );
}
