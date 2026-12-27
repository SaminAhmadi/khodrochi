import { cn } from "@/lib/cn";
import type { BodyPaintInput } from "@/lib/filters/applyFilters";
import {
  bodyPanelSchema,
  type BodyPanel,
  type PanelStatus,
} from "@/lib/schemas/car.schema";

export type BodyPaintMapSize = "sm" | "md";

export type BodyPaintMapProps = {
  bodyPaint: BodyPaintInput;
  size?: BodyPaintMapSize;
  showLegend?: boolean;
  className?: string;
};

type PanelBox = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rx: number;
};

export const BODY_PANEL_LABELS: Readonly<Record<BodyPanel, string>> = {
  hood: "کاپوت",
  roof: "سقف",
  trunk: "صندوق عقب",
  fl: "گلگیر جلو چپ",
  fr: "گلگیر جلو راست",
  rl: "گلگیر عقب چپ",
  rr: "گلگیر عقب راست",
  pillars: "ستون‌ها",
};

const PANEL_STATUS_LABELS: Readonly<
  Record<Exclude<PanelStatus, "original">, string>
> = {
  painted: "رنگ‌شده",
  replaced: "تعویضی",
};

const SINGLE_PANEL_BOXES: Readonly<
  Record<Exclude<BodyPanel, "pillars">, PanelBox>
> = {
  hood: { x: 11, y: 5, width: 26, height: 16, rx: 6 },
  roof: { x: 15, y: 27, width: 18, height: 33, rx: 4 },
  trunk: { x: 11, y: 66, width: 26, height: 16, rx: 5 },
  fl: { x: 2, y: 22, width: 6.5, height: 20, rx: 3 },
  fr: { x: 39.5, y: 22, width: 6.5, height: 20, rx: 3 },
  rl: { x: 2, y: 45, width: 6.5, height: 20, rx: 3 },
  rr: { x: 39.5, y: 45, width: 6.5, height: 20, rx: 3 },
};

const PILLAR_RAILS: readonly PanelBox[] = [
  { x: 10, y: 24, width: 3.5, height: 39, rx: 1.75 },
  { x: 34.5, y: 24, width: 3.5, height: 39, rx: 1.75 },
];

const SIZE_CLASSES: Readonly<Record<BodyPaintMapSize, string>> = {
  sm: "h-12 w-[26px]",
  md: "h-24 w-[52px]",
};

type StatusVisualStyle = {
  readonly fill: string;
  readonly stroke: string;
  readonly strokeWidth: number;
  readonly strokeDasharray?: string;
};

const STATUS_STYLES: Readonly<Record<PanelStatus, StatusVisualStyle>> = {
  original: {
    fill: "var(--green-soft)",
    stroke: "var(--green)",
    strokeWidth: 1.2,
  },
  painted: {
    fill: "var(--amber-soft)",
    stroke: "var(--amber)",
    strokeWidth: 1.35,
    strokeDasharray: "2.4 1.4",
  },
  replaced: {
    fill: "var(--danger-soft)",
    stroke: "var(--danger)",
    strokeWidth: 1.45,
  },
};

/**
 * Generates an accessible Persian summary of non-original panels for screen
 * readers so status is never conveyed by color alone (Decision 0012 / WCAG 1.4.1).
 */
export function describeBodyPaint(bodyPaint: BodyPaintInput): string {
  const issues: string[] = [];

  for (const panel of bodyPanelSchema.options) {
    const status = bodyPaint[panel] ?? "original";
    if (status !== "original") {
      issues.push(`${BODY_PANEL_LABELS[panel]} ${PANEL_STATUS_LABELS[status]}`);
    }
  }

  if (issues.length === 0) {
    return "وضعیت بدنه: کاملاً بی‌رنگ و فابریک";
  }

  return `وضعیت بدنه: ${issues.join("، ")}`;
}

function PanelShape({
  box,
  status,
}: {
  box: PanelBox;
  status: PanelStatus;
}) {
  const style = STATUS_STYLES[status];
  const inset = Math.min(box.width, box.height) * 0.28;

  return (
    <>
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        rx={box.rx}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={style.strokeWidth}
        strokeDasharray={style.strokeDasharray}
      />
      {status === "replaced" && (
        <path
          d={`M${box.x + inset} ${box.y + inset} L${box.x + box.width - inset} ${box.y + box.height - inset} M${box.x + box.width - inset} ${box.y + inset} L${box.x + inset} ${box.y + box.height - inset}`}
          stroke="var(--danger)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      )}
    </>
  );
}

function LegendSwatch({
  status,
  label,
}: {
  status: PanelStatus;
  label: string;
}) {
  const style = STATUS_STYLES[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
      <svg
        viewBox="0 0 14 14"
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="11"
          height="11"
          rx="3"
          fill={style.fill}
          stroke={style.stroke}
          strokeWidth="1.35"
          strokeDasharray={style.strokeDasharray}
        />
        {status === "replaced" && (
          <path
            d="M4.5 4.5 L9.5 9.5 M9.5 4.5 L4.5 9.5"
            stroke="var(--danger)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        )}
      </svg>
      <span>{label}</span>
    </span>
  );
}

/**
 * 2D top-down 8-panel car body-paint diagram (PRD FR-23 / Decision 0012).
 * Uses solid green (original), dashed amber (painted), and cross-marked danger
 * (replaced) tokens plus a complete Persian `aria-label` summary.
 */
export function BodyPaintMap({
  bodyPaint,
  size = "sm",
  showLegend = false,
  className,
}: BodyPaintMapProps) {
  const summary = describeBodyPaint(bodyPaint);
  const pillarsStatus = bodyPaint.pillars ?? "original";

  const diagram = (
    <svg
      viewBox="0 0 48 88"
      role="img"
      aria-label={summary}
      focusable="false"
      className={cn(
        "shrink-0 select-none",
        SIZE_CLASSES[size],
        !showLegend && className,
      )}
    >
      <rect
        x="6.5"
        y="2.5"
        width="35"
        height="83"
        rx="11"
        fill="var(--paper)"
        stroke="var(--line-strong)"
        strokeWidth="0.8"
      />
      {(
        Object.entries(SINGLE_PANEL_BOXES) as [
          Exclude<BodyPanel, "pillars">,
          PanelBox,
        ][]
      ).map(([panel, box]) => {
        const status = bodyPaint[panel] ?? "original";
        return (
          <g key={panel} data-panel={panel} data-status={status}>
            <PanelShape box={box} status={status} />
          </g>
        );
      })}
      <g data-panel="pillars" data-status={pillarsStatus}>
        {PILLAR_RAILS.map((rail, index) => (
          <PanelShape key={index} box={rail} status={pillarsStatus} />
        ))}
      </g>
    </svg>
  );

  if (!showLegend) {
    return diagram;
  }

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      {diagram}
      <div className="flex flex-col gap-1.5" aria-hidden="true">
        <LegendSwatch status="original" label="فابریک" />
        <LegendSwatch status="painted" label="رنگ‌شده" />
        <LegendSwatch status="replaced" label="تعویضی" />
      </div>
    </div>
  );
}
