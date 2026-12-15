import type { ReactNode } from "react";
import { AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/cn";

type BaseChipProps = {
  label: string;
  icon?: ReactNode;
  className?: string;
};

type ActionChipProps = BaseChipProps & {
  variant?: "action";
  onClick?: () => void;
  disabled?: boolean;
};

type RemovableChipProps = BaseChipProps & {
  variant: "removable";
  onRemove: () => void;
  removeLabel?: string;
};

type CautionChipProps = BaseChipProps & {
  variant: "caution";
};

export type ChipProps = ActionChipProps | RemovableChipProps | CautionChipProps;

export function Chip(props: ChipProps) {
  if (props.variant === "caution") {
    const icon = props.icon ?? (
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    );

    return (
      <div
        role="note"
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-amber-line bg-amber-soft px-3.5 py-2 text-xs font-semibold text-amber",
          props.className,
        )}
      >
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
        <span>{props.label}</span>
      </div>
    );
  }

  if (props.variant === "removable") {
    return (
      <span
        className={cn(
          "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-card ps-3 pe-1.5 py-1 text-xs font-semibold text-ink",
          props.className,
        )}
      >
        {props.icon && (
          <span className="inline-flex shrink-0 text-blue" aria-hidden="true">
            {props.icon}
          </span>
        )}
        <span>{props.label}</span>
        <button
          type="button"
          onClick={props.onRemove}
          aria-label={props.removeLabel ?? `حذف فیلتر ${props.label}`}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper text-muted transition-colors duration-150 hover:bg-ink hover:text-card cursor-pointer"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      className={cn(
        "inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-ink cursor-pointer",
        "transition-[transform,border-color,background-color,color] duration-150 ease-glide",
        "hover:border-blue hover:bg-blue-soft hover:text-blue active:scale-[0.97]",
        "disabled:opacity-45 disabled:cursor-not-allowed",
        props.className,
      )}
    >
      {props.icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {props.icon}
        </span>
      )}
      <span>{props.label}</span>
    </button>
  );
}
