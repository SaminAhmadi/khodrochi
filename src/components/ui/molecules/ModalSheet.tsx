"use client";

import { useEffect, useId, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "../atoms/Button";

export type ModalSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerBadge?: ReactNode;
  closeLabel?: string;
  className?: string;
  children: ReactNode;
};

export function ModalSheet({
  open,
  onClose,
  title,
  subtitle,
  headerBadge,
  closeLabel = "بستن",
  className,
  children,
}: ModalSheetProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-3 backdrop-blur-[4px]"
    >
      <div
        className={cn(
          "max-h-[92dvh] w-full max-w-[780px] overflow-y-auto rounded-lg border border-line bg-card shadow-2xl",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2
                id={titleId}
                className="truncate text-base font-extrabold text-ink"
              >
                {title}
              </h2>
              {headerBadge}
            </div>
            {subtitle && (
              <p className="mt-0.5 text-xs text-muted tabular-nums">
                {subtitle}
              </p>
            )}
          </div>
          <Button
            variant="secondary"
            size="icon"
            onClick={onClose}
            aria-label={closeLabel}
            className="shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
