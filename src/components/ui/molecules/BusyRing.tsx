import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BusyRingProps = {
  busy?: boolean;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
};

/**
 * Conic-gradient animated border wrapper for active AI states (PRD FR-3).
 */
export function BusyRing({
  busy = false,
  className,
  innerClassName,
  children,
}: BusyRingProps) {
  return (
    <div
      data-busy={busy ? "true" : "false"}
      aria-busy={busy || undefined}
      className={cn(
        "relative rounded-lg p-[1.5px] transition-[background,box-shadow] duration-250 ease-glide",
        busy
          ? "khodrochi-busy-ring shadow-md"
          : "bg-line shadow-sm focus-within:bg-blue focus-within:shadow-md",
        className,
      )}
    >
      <div className={cn("rounded-[20.5px] bg-card", innerClassName)}>
        {children}
      </div>
    </div>
  );
}
