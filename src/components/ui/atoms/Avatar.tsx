import { User } from "lucide-react";
import { cn } from "@/lib/cn";

export type BrandMarkSize = "sm" | "md" | "lg";

export type BrandMarkProps = {
  size?: BrandMarkSize;
  className?: string;
};

const MARK_SIZES: Record<BrandMarkSize, string> = {
  sm: "h-8 w-8 rounded-[11px]",
  md: "h-9 w-9 rounded-sm",
  lg: "h-11 w-11 rounded-sm",
};

/**
 * Khodrochi "Steering-Chat Copilot" (فرمان گفتگو) brand mark:
 * a 3-spoke geometric steering wheel whose outer rim flows tangentially
 * into Khodrochi's signature single-corner chat bubble.
 */
export function BrandMark({ size = "md", className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 place-items-center bg-blue text-card shadow-sm",
        MARK_SIZES[size],
        className,
      )}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="h-full w-full"
      >
        <path
          d="M10.5 24A13.5 13.5 0 1 1 24 37.5H13.2Q10.5 37.5 10.5 34.8V24Z"
          stroke="currentColor"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <path
          d="M11.2 22.4L20.6 23.8M36.8 22.4L27.4 23.8M24 27.4V36.8"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle
          cx="24"
          cy="24"
          r="2.65"
          stroke="currentColor"
          strokeWidth="2.5"
        />
      </svg>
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
