import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  | "neutral"
  | "blue"
  | "green"
  | "amber"
  | "danger"
  | "divar"
  | "bama"
  | "sheypoor"
  | "khodro45";

export type BadgeVariant = "soft" | "solid";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  dot?: boolean;
  icon?: ReactNode;
};

const SOFT_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-paper-subtle text-ink border border-line",
  blue: "bg-blue-soft text-blue border border-blue/15",
  green: "bg-green-soft text-green border border-green/15",
  amber: "bg-amber-soft text-amber border border-amber-line",
  danger: "bg-danger-soft text-danger border border-danger/20",
  divar: "bg-danger-soft text-divar border border-divar/20",
  bama: "bg-blue-soft text-bama border border-bama/20",
  sheypoor: "bg-paper-subtle text-sheypoor border border-sheypoor/25",
  khodro45: "bg-amber-soft text-khodro45 border border-khodro45/20",
};

const SOLID_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-ink text-card border border-ink",
  blue: "bg-blue text-card border border-blue",
  green: "bg-green text-card border border-green",
  amber: "bg-amber text-card border border-amber",
  danger: "bg-danger text-card border border-danger",
  divar: "bg-divar text-card border border-divar",
  bama: "bg-bama text-card border border-bama",
  sheypoor: "bg-sheypoor text-card border border-sheypoor",
  khodro45: "bg-khodro45 text-card border border-khodro45",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-muted",
  blue: "bg-blue",
  green: "bg-green",
  amber: "bg-amber",
  danger: "bg-danger",
  divar: "bg-divar",
  bama: "bg-bama",
  sheypoor: "bg-sheypoor",
  khodro45: "bg-khodro45",
};

const PLATFORM_TONES = new Set<BadgeTone>([
  "divar",
  "bama",
  "sheypoor",
  "khodro45",
]);

export function Badge({
  tone = "neutral",
  variant,
  dot = false,
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  const resolvedVariant: BadgeVariant =
    variant ?? (PLATFORM_TONES.has(tone) ? "solid" : "soft");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold leading-none whitespace-nowrap",
        resolvedVariant === "solid" ? SOLID_CLASSES[tone] : SOFT_CLASSES[tone],
        className,
      )}
      {...rest}
    >
      {dot && (
        <span
          className={cn(
            "h-2 w-2 shrink-0 rounded-full",
            resolvedVariant === "solid" ? "bg-card" : DOT_CLASSES[tone],
          )}
          aria-hidden="true"
        />
      )}
      {icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
