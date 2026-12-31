import type { ComponentPropsWithRef, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "ghost"
  | "danger"
  | "sketch";

export type ButtonSize = "sm" | "md" | "icon";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  pressed?: boolean;
  leadingIcon?: ReactNode;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-card border border-ink hover:bg-blue hover:border-blue",
  secondary:
    "bg-card text-ink border border-line hover:border-line-strong hover:bg-paper",
  accent:
    "bg-blue-soft text-blue border border-blue/20 hover:bg-blue hover:text-card hover:border-blue",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-paper-subtle",
  danger:
    "bg-danger text-card border border-danger hover:bg-[color-mix(in_srgb,var(--danger)_84%,var(--ink))] hover:border-[color-mix(in_srgb,var(--danger)_84%,var(--ink))]",
  sketch:
    "rounded-full bg-sketch-paper text-sketch-ink border border-sketch-ink hover:bg-paper-subtle aria-pressed:bg-sketch-ink aria-pressed:text-card",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-xs gap-1.5 rounded-sm",
  md: "min-h-11 px-4 text-sm gap-2 rounded-sm",
  icon: "h-11 w-11 shrink-0 p-0 rounded-sm",
};

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  pressed,
  leadingIcon,
  disabled,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-pressed={pressed}
      className={cn(
        "inline-flex items-center justify-center font-bold whitespace-nowrap select-none cursor-pointer",
        "transition-[transform,background-color,border-color,color] duration-150 ease-glide",
        "active:scale-[0.97] disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100",
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        variant === "sketch" && "rounded-full",
        className,
      )}
      {...rest}
    >
      {loading ? (
        <Loader2
          className="h-4 w-4 shrink-0 animate-spin"
          aria-hidden="true"
        />
      ) : (
        leadingIcon && (
          <span className="inline-flex shrink-0" aria-hidden="true">
            {leadingIcon}
          </span>
        )
      )}
      {children}
    </button>
  );
}
