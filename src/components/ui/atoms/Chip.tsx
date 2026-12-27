import type { ReactNode, Ref } from "react";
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
  ref?: Ref<HTMLButtonElement>;
};

type RemovableChipProps = BaseChipProps & {
  variant: "removable";
  onRemove: () => void;
  removeLabel?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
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
    const {
      ref,
      onRemove,
      disabled,
      removeLabel,
      label,
      icon,
      className,
    } = props;

    return (
      <button
        ref={ref}
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={removeLabel ?? `حذف فیلتر ${label}`}
        className={cn(
          "group inline-flex min-h-11 min-w-11 items-center gap-2 rounded-full border border-line bg-card ps-3.5 pe-2 py-1.5 text-xs font-semibold text-ink cursor-pointer select-none",
          "transition-[transform,border-color,background-color] duration-150 ease-glide",
          "hover:border-line-strong active:scale-[0.97]",
          "disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100",
          className,
        )}
      >
        {icon && (
          <span className="inline-flex shrink-0 text-blue" aria-hidden="true">
            {icon}
          </span>
        )}
        <span>{label}</span>
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper text-muted transition-colors duration-150 group-hover:bg-ink group-hover:text-card"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </span>
      </button>
    );
  }

  const { ref, onClick, disabled, label, icon, className } = props;

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-ink cursor-pointer select-none",
        "transition-[transform,border-color,background-color,color] duration-150 ease-glide",
        "hover:border-blue hover:bg-blue-soft hover:text-blue active:scale-[0.97]",
        "disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100",
        className,
      )}
    >
      {icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{label}</span>
    </button>
  );
}
