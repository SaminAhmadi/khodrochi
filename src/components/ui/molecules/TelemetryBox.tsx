import { cn } from "@/lib/cn";

export type TelemetryTone = "default" | "green" | "amber" | "blue" | "danger";

export type TelemetryBoxProps = {
  label: string;
  value: string;
  tone?: TelemetryTone;
  numeric?: boolean;
  className?: string;
};

const VALUE_TONES: Record<TelemetryTone, string> = {
  default: "text-ink",
  green: "text-green",
  amber: "text-amber",
  blue: "text-blue",
  danger: "text-danger",
};

export function TelemetryBox({
  label,
  value,
  tone = "default",
  numeric = false,
  className,
}: TelemetryBoxProps) {
  return (
    <div
      className={cn(
        "rounded-sm border border-line bg-paper px-3 py-2.5",
        className,
      )}
    >
      <div className="text-xs font-semibold text-muted">{label}</div>
      <div
        className={cn(
          "mt-1 text-sm font-bold leading-snug",
          VALUE_TONES[tone],
          numeric && "tabular-nums font-extrabold",
        )}
      >
        {value}
      </div>
    </div>
  );
}
