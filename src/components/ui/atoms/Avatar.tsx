import { User } from "lucide-react";
import { cn } from "@/lib/cn";

export type BrandMarkSize = "sm" | "md" | "lg";

export type BrandMarkProps = {
  size?: BrandMarkSize;
  className?: string;
};

const MARK_SIZES: Record<BrandMarkSize, string> = {
  sm: "h-8 w-8 text-sm rounded-[11px]",
  md: "h-9 w-9 text-base rounded-sm",
  lg: "h-11 w-11 text-lg rounded-sm",
};

export function BrandMark({ size = "md", className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 place-items-center bg-blue font-black text-card shadow-sm",
        MARK_SIZES[size],
        className,
      )}
    >
      خ
    </span>
  );
}

export type AccountPlaceholderProps = {
  label?: string;
  className?: string;
};

/**
 * Non-functional header account icon placeholder for Phase 1 (PRD FR-6 / D1).
 */
export function AccountPlaceholder({
  label = "حساب کاربری — به‌زودی",
  className,
}: AccountPlaceholderProps) {
  return (
    <span
      role="img"
      title={label}
      aria-label={label}
      className={cn(
        "inline-grid h-10 w-10 shrink-0 place-items-center rounded-sm border border-line bg-card text-muted",
        className,
      )}
    >
      <User className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}
