import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format/persian";

export type DealScoreRingProps = {
  score: number;
  size?: number;
  label?: string;
  className?: string;
};

const RADIUS = 16;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type ScoreBand = {
  strokeClass: string;
  verdict: string;
};

/**
 * Score bands defined in PRD §7.2:
 * >= 70 good deal (green), 40-69 fair (muted), < 40 expensive/risky (amber).
 */
function resolveScoreBand(score: number): ScoreBand {
  if (score >= 70) {
    return { strokeClass: "stroke-green", verdict: "معامله خوب" };
  }
  if (score >= 40) {
    return { strokeClass: "stroke-muted", verdict: "منصفانه" };
  }
  return { strokeClass: "stroke-amber", verdict: "نیازمند بررسی" };
}

export function DealScoreRing({
  score,
  size = 52,
  label,
  className,
}: DealScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const offset = CIRCUMFERENCE * (1 - clamped / 100);
  const band = resolveScoreBand(clamped);
  const persianScore = toPersianDigits(clamped);
  const ariaLabel =
    label ?? `امتیاز ارزش خرید ${persianScore} از ۱۰۰ — ${band.verdict}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label={ariaLabel}
      className={cn("shrink-0 tabular-nums", className)}
    >
      <circle
        cx="20"
        cy="20"
        r={RADIUS}
        fill="none"
        className="stroke-line"
        strokeWidth="4"
      />
      <circle
        cx="20"
        cy="20"
        r={RADIUS}
        fill="none"
        className={cn(
          band.strokeClass,
          "transition-[stroke-dashoffset] duration-700 ease-glide",
        )}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={offset}
        transform="rotate(-90 20 20)"
      />
      <text
        x="20"
        y="24"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        className="fill-ink"
      >
        {persianScore}
      </text>
    </svg>
  );
}
