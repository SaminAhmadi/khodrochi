import { cn } from "@/lib/cn";

export type CarSilhouetteTone = "neutral" | "blue" | "green" | "amber";

export type CarSilhouetteProps = {
  tone?: CarSilhouetteTone;
  mirrored?: boolean;
  label?: string;
  className?: string;
};

type TonePalette = {
  readonly bodyFill: string;
  readonly bodyStroke: string;
  readonly bodyStrokeOpacity: number;
  readonly windowFill: string;
  readonly windowOpacity: number;
};

const TONE_PALETTES: Readonly<Record<CarSilhouetteTone, TonePalette>> = {
  neutral: {
    bodyFill: "color-mix(in srgb, var(--line-strong) 42%, var(--card))",
    bodyStroke: "var(--ink)",
    bodyStrokeOpacity: 0.3,
    windowFill: "color-mix(in srgb, var(--ink) 78%, var(--blue))",
    windowOpacity: 0.8,
  },
  blue: {
    bodyFill: "var(--blue)",
    bodyStroke: "var(--blue)",
    bodyStrokeOpacity: 0.9,
    windowFill: "var(--blue-soft)",
    windowOpacity: 0.92,
  },
  green: {
    bodyFill: "color-mix(in srgb, var(--green) 24%, var(--green-soft))",
    bodyStroke: "var(--green)",
    bodyStrokeOpacity: 0.55,
    windowFill: "color-mix(in srgb, var(--ink) 75%, var(--green))",
    windowOpacity: 0.8,
  },
  amber: {
    bodyFill: "color-mix(in srgb, var(--amber) 24%, var(--amber-soft))",
    bodyStroke: "var(--amber)",
    bodyStrokeOpacity: 0.55,
    windowFill: "color-mix(in srgb, var(--ink) 78%, var(--amber))",
    windowOpacity: 0.8,
  },
};

/**
 * Token-driven side-profile car vector silhouette from `design-reference/chat-prototype-v2.html`
 * (Decision 0012). Reusable in `CarCard` headers and as `RoadTracker`'s `tone="blue"` runner.
 */
export function CarSilhouette({
  tone = "neutral",
  mirrored = false,
  label,
  className,
}: CarSilhouetteProps) {
  const palette = TONE_PALETTES[tone];
  const isDecorative = !label;

  return (
    <svg
      viewBox="0 0 120 48"
      role={isDecorative ? undefined : "img"}
      aria-label={isDecorative ? undefined : label}
      aria-hidden={isDecorative ? true : undefined}
      focusable="false"
      data-tone={tone}
      className={cn(
        "select-none",
        mirrored && "-scale-x-100",
        className,
      )}
    >
      <ellipse
        cx="61"
        cy="44"
        rx="52"
        ry="3"
        fill="color-mix(in srgb, var(--ink) 12%, transparent)"
      />
      <path
        d="M8 34 L10 26 Q12 22 20 21 L38 20 L50 11 Q53 9 58 9 L80 9 Q86 9 90 13 L98 20 L108 22 Q114 24 114 30 L114 34 Z"
        fill={palette.bodyFill}
        stroke={palette.bodyStroke}
        strokeOpacity={palette.bodyStrokeOpacity}
        strokeWidth="1.1"
      />
      <path
        d="M42 20 L52 12 L66 12 L66 20 Z M70 12 L83 12 L91 20 L70 20 Z"
        fill={palette.windowFill}
        opacity={palette.windowOpacity}
      />
      <circle cx="30" cy="36" r="7.5" fill="var(--ink)" />
      <circle cx="30" cy="36" r="3" fill="var(--line-strong)" />
      <circle cx="92" cy="36" r="7.5" fill="var(--ink)" />
      <circle cx="92" cy="36" r="3" fill="var(--line-strong)" />
    </svg>
  );
}
