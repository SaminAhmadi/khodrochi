import type { ReactNode } from "react";
import { AlertCircle, AlertTriangle, SearchX } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";

export type StateCardVariant = "empty" | "error" | "caution";

export type StateCardProps = {
  variant: StateCardVariant;
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  secondaryContent?: ReactNode;
  className?: string;
};

const ICON_BG: Record<StateCardVariant, string> = {
  empty: "bg-blue-soft text-blue",
  error: "bg-danger-soft text-danger",
  caution: "bg-amber-soft text-amber",
};

function defaultIcon(variant: StateCardVariant): ReactNode {
  switch (variant) {
    case "empty":
      return <SearchX className="h-6 w-6" aria-hidden="true" />;
    case "error":
      return <AlertCircle className="h-6 w-6" aria-hidden="true" />;
    case "caution":
      return <AlertTriangle className="h-6 w-6" aria-hidden="true" />;
  }
}

export function StateCard({
  variant,
  title,
  description,
  icon,
  actionLabel,
  onAction,
  secondaryContent,
  className,
}: StateCardProps) {
  const role = variant === "error" ? "alert" : "status";

  return (
    <Card
      padding="lg"
      role={role}
      className={cn("text-center", className)}
    >
      <div
        aria-hidden="true"
        className={cn(
          "mx-auto grid h-12 w-12 place-items-center rounded-md",
          ICON_BG[variant],
        )}
      >
        {icon ?? defaultIcon(variant)}
      </div>
      <h3 className="mt-3 text-base font-extrabold text-ink">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-4 flex justify-center">
          <Button
            variant={variant === "error" ? "primary" : "accent"}
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        </div>
      )}
      {secondaryContent && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {secondaryContent}
        </div>
      )}
    </Card>
  );
}
