"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/atoms/Card";
import { cn } from "@/lib/cn";
import type { PerSourceCounts } from "@/lib/filters/applyFilters";
import { toPersianDigits } from "@/lib/format/persian";
import { prefersReducedMotion } from "@/lib/motion";
import { PLATFORM_SOURCES } from "@/lib/sources";
import { CarSilhouette } from "./CarSilhouette";

export type RoadTrackerProps = {
  counts: PerSourceCounts;
  loading?: boolean;
  animate?: boolean;
  onAnimationComplete?: () => void;
  className?: string;
};

// Centered positions of the 4 stations inside a 4-column equal-width RTL grid.
const STATION_POSITIONS_PCT = [12.5, 37.5, 62.5, 87.5] as const;
const FINISH_STEP = PLATFORM_SOURCES.length + 1; // 5 = parked at inline-end finish

const CUMULATIVE_STEP_TIMES_MS = [80, 320, 560, 800, 1040] as const;
const TICK_FRAMES = 6;
const TICK_INTERVAL_MS = 35;

function computeTotalCount(counts: PerSourceCounts): number {
  let sum = 0;
  for (const source of PLATFORM_SOURCES) {
    sum += Math.max(0, counts[source.id] ?? 0);
  }
  return sum;
}

export function buildRoadTrackerSummary(counts: PerSourceCounts): string {
  const total = computeTotalCount(counts);
  const breakdown = PLATFORM_SOURCES.map(
    (source) =>
      `${source.label} ${toPersianDigits(Math.max(0, counts[source.id] ?? 0))}`,
  ).join("، ");

  return `جستجو کامل شد: در مجموع ${toPersianDigits(total)} آگهی هم‌خوان پیدا شد — ${breakdown}.`;
}

function resolveRunnerPosition(step: number): string {
  if (step <= 0) {
    return "20px";
  }
  if (step <= PLATFORM_SOURCES.length) {
    // Map station percentage inside the `inset-x-7` (28px each side) inner rail.
    const pct = STATION_POSITIONS_PCT[step - 1] / 100;
    return `calc(28px + (100% - 56px) * ${pct})`;
  }
  return "calc(100% - 20px)";
}

function StationCount({
  target,
  visited,
  shouldTick,
}: {
  target: number;
  visited: boolean;
  shouldTick: boolean;
}) {
  const safeTarget = Math.max(0, Math.round(target));
  const [tickProgress, setTickProgress] = useState<{
    done: boolean;
    value: number;
  }>(() => ({
    done: !shouldTick,
    value: shouldTick ? 0 : safeTarget,
  }));

  useEffect(() => {
    if (!visited || !shouldTick || tickProgress.done) {
      return;
    }

    if (safeTarget === 0) {
      const timer = setTimeout(() => {
        setTickProgress({ done: true, value: 0 });
      }, 0);
      return () => clearTimeout(timer);
    }

    let frame = 0;
    const interval = setInterval(() => {
      frame += 1;
      if (frame >= TICK_FRAMES) {
        clearInterval(interval);
        setTickProgress({ done: true, value: safeTarget });
        return;
      }
      const ratio = 1 - (1 - frame / TICK_FRAMES) ** 3;
      setTickProgress({
        done: false,
        value: Math.round(safeTarget * ratio),
      });
    }, TICK_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [visited, shouldTick, safeTarget, tickProgress.done]);

  if (!visited) {
    return <span>–</span>;
  }

  const displayed =
    !shouldTick || tickProgress.done ? safeTarget : tickProgress.value;
  return <span>{toPersianDigits(displayed)}</span>;
}

/**
 * 4-platform search progress road tracker (PRD FR-20, Exit Criteria E5 & E6).
 * Drives `CarSilhouette` across Divar → Bama → Sheypoor → Khodro45 with real
 * deterministic counts, skipping motion under `prefers-reduced-motion` or `animate={false}`.
 */
export function RoadTracker({
  counts,
  loading = false,
  animate = true,
  onAnimationComplete,
  className,
}: RoadTrackerProps) {
  const reducedMotion = prefersReducedMotion();
  const shouldAnimate = animate && !reducedMotion;

  const [driveStep, setDriveStep] = useState<number>(() =>
    !loading && !shouldAnimate ? FINISH_STEP : 0,
  );
  const completedRef = useRef(!loading && !shouldAnimate);
  const onCompleteRef = useRef(onAnimationComplete);

  useEffect(() => {
    onCompleteRef.current = onAnimationComplete;
  }, [onAnimationComplete]);

  // If `animate` is false or reduced motion is active, bypass step state directly.
  const effectiveStep = loading
    ? 0
    : !shouldAnimate
      ? FINISH_STEP
      : driveStep;

  useEffect(() => {
    if (loading || !shouldAnimate || completedRef.current) {
      return;
    }

    const timers = CUMULATIVE_STEP_TIMES_MS.map((timeMs, index) => {
      const targetStep = index + 1;
      return setTimeout(() => {
        setDriveStep(targetStep);
        if (targetStep >= FINISH_STEP) {
          completedRef.current = true;
          onCompleteRef.current?.();
        }
      }, timeMs);
    });

    return () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
    };
  }, [loading, shouldAnimate]);

  const isComplete = !loading && effectiveStep >= FINISH_STEP;
  const isLaneMoving = loading || !isComplete;
  const total = computeTotalCount(counts);

  return (
    <Card
      padding="none"
      data-testid="road-tracker"
      className={cn("px-3.5 py-3", className)}
    >
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {isComplete
          ? buildRoadTrackerSummary(counts)
          : "در حال جستجوی آگهی‌ها در دیوار، باما، شیپور و خودرو ۴۵"}
      </div>

      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        {isComplete ? (
          <span className="inline-flex items-center gap-1 font-bold text-green">
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>جستجو کامل شد</span>
          </span>
        ) : (
          <span className="text-muted">
            در حال بررسی آگهی‌های دیوار، باما، شیپور و خودرو ۴۵…
          </span>
        )}

        {isComplete && (
          <span className="text-muted tabular-nums">
            <strong className="font-extrabold text-ink">
              {toPersianDigits(total)}
            </strong>{" "}
            آگهی هم‌خوان
          </span>
        )}
      </div>

      <div
        aria-hidden="true"
        className="relative h-11 overflow-hidden rounded-sm bg-paper-subtle"
      >
        <div
          className={cn(
            "khodrochi-road-lane absolute inset-x-0 top-1/2 -mt-px h-0.5",
            isLaneMoving && "khodrochi-road-lane-moving",
          )}
        />

        <div className="absolute inset-y-0 inset-x-7">
          {PLATFORM_SOURCES.map((source, index) => {
            const isVisited = effectiveStep >= index + 1;
            return (
              <span
                key={source.id}
                data-station={source.id}
                data-visited={isVisited ? "true" : "false"}
                style={{ insetInlineStart: `${STATION_POSITIONS_PCT[index]}%` }}
                className={cn(
                  "absolute top-1/2 -mt-[7px] h-3.5 w-3.5 translate-x-1/2 rounded-full transition-[transform,background-color,border-color] duration-300 ease-spring",
                  isVisited
                    ? cn("scale-125 border-transparent", source.dotClass)
                    : "border-[2.5px] border-line-strong bg-card",
                )}
              />
            );
          })}
        </div>

        <div
          data-testid="road-runner"
          style={{ insetInlineStart: resolveRunnerPosition(effectiveStep) }}
          className="absolute top-1/2 -mt-[9px] w-9 translate-x-1/2 transition-[inset-inline-start] duration-300 ease-glide"
        >
          <CarSilhouette tone="blue" className="w-full" />
        </div>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-1 px-7 text-center text-[11px] sm:text-xs">
        {PLATFORM_SOURCES.map((source, index) => {
          const isVisited = effectiveStep >= index + 1;
          return (
            <div
              key={source.id}
              data-station-label={source.id}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 leading-tight transition-colors duration-200",
                isVisited ? source.textClass : "text-muted",
              )}
            >
              <span className="font-semibold">{source.label}</span>
              <span className="font-extrabold tabular-nums">
                <StationCount
                  target={counts[source.id]}
                  visited={isVisited}
                  shouldTick={shouldAnimate && !isComplete}
                />
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
