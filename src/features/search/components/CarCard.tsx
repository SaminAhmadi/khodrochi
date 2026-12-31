import { AlertTriangle, Check } from "lucide-react";
import { Badge } from "@/components/ui/atoms/Badge";
import { Card } from "@/components/ui/atoms/Card";
import { Skeleton } from "@/components/ui/atoms/Skeleton";
import { cn } from "@/lib/cn";
import { summarizeBodyPaint } from "@/lib/filters/applyFilters";
import { formatMileage } from "@/lib/format/mileage";
import { toPersianDigits } from "@/lib/format/persian";
import { formatPrice } from "@/lib/price/formatPrice";
import type { Car } from "@/lib/schemas/car.schema";
import { getPlatformSource } from "@/lib/sources";
import { BodyPaintMap } from "./BodyPaintMap";
import { CarSilhouette } from "./CarSilhouette";

export type CarCardProps = {
  car: Car;
  matchReason: string;
  className?: string;
};

export type CarCardSkeletonProps = {
  className?: string;
};

export const CAR_CARD_WIDTH_PX = 252;
export const CAR_CARD_GAP_PX = 12;

const CARD_SHELL_CLASS = "flex w-[252px] shrink-0 snap-start flex-col overflow-hidden";
const CURRENCY_LABEL = "تومان";

export function formatCarTitle(car: Pick<Car, "model" | "trim">): string {
  const rawTitle = car.trim ? `${car.model} ${car.trim}` : car.model;
  return toPersianDigits(rawTitle.trim());
}

type SplitPriceDisplay = {
  readonly amount: string;
  readonly unitLabel: string;
};

/**
 * Splits `formatPrice(priceToman)` into the emphasized numeric magnitude and
 * trailing Persian unit + currency suffix so numbers come solely from `lib/price`.
 */
function splitFormattedPrice(priceToman: number): SplitPriceDisplay {
  const formatted = formatPrice(priceToman);
  const trailingCurrency = ` ${CURRENCY_LABEL}`;

  if (formatted.endsWith(trailingCurrency)) {
    return {
      amount: formatted.slice(0, -trailingCurrency.length),
      unitLabel: CURRENCY_LABEL,
    };
  }

  const firstSpace = formatted.indexOf(" ");
  if (firstSpace === -1) {
    return { amount: formatted, unitLabel: "" };
  }

  const amount = formatted.slice(0, firstSpace);
  const unit = formatted.slice(firstSpace + 1);
  return {
    amount,
    unitLabel: `${unit} ${CURRENCY_LABEL}`,
  };
}

/**
 * Explainable used-car listing card (PRD FR-23, Decision 0012).
 * Renders all values with Persian digits (`tabular-nums`), a platform badge,
 * 2D 8-panel `BodyPaintMap`, spoken Toman price, and truthful `matchReason` pill.
 */
export function CarCard({ car, matchReason, className }: CarCardProps) {
  const platform = getPlatformSource(car.source);
  const paintSummary = summarizeBodyPaint(car.bodyPaint);
  const isCleanBody =
    paintSummary.paintedCount === 0 && paintSummary.replacedCount === 0;

  const title = formatCarTitle(car);
  const yearLabel = toPersianDigits(car.year);
  const mileageLabel = formatMileage(car.mileageKm);
  const cityLabel = toPersianDigits(car.city);
  const gearboxLabel = car.gearbox === "automatic" ? "اتومات" : "دنده‌ای";
  const price = splitFormattedPrice(car.priceToman);
  const normalizedReason = toPersianDigits(matchReason);

  return (
    <Card
      as="article"
      padding="none"
      interactive
      aria-label={title}
      className={cn("group", CARD_SHELL_CLASS, className)}
    >
      <div
        className={cn(
          "relative grid h-[108px] place-items-center border-b border-line/70",
          isCleanBody ? "bg-green-soft" : "bg-amber-soft",
        )}
      >
        <CarSilhouette
          tone={isCleanBody ? "green" : "amber"}
          className="w-[152px] transition-transform duration-300 ease-glide group-hover:-translate-x-1 motion-reduce:transform-none"
        />
        <Badge tone={car.source} className="absolute top-2.5 start-2.5">
          {platform.label}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div
              title={title}
              className="truncate text-[15px] font-extrabold text-ink"
            >
              {title}
            </div>
            <div className="mt-1 truncate text-xs font-semibold text-muted tabular-nums">
              {yearLabel} • {mileageLabel}
            </div>
            <div className="mt-0.5 truncate text-xs text-muted">
              {cityLabel} • {gearboxLabel}
            </div>
          </div>
          <BodyPaintMap bodyPaint={car.bodyPaint} size="sm" />
        </div>

        <div className="mt-3 flex items-baseline gap-1 tabular-nums">
          <span className="text-xl font-black text-ink">{price.amount}</span>
          {price.unitLabel && (
            <span className="text-xs font-semibold text-muted">
              {price.unitLabel}
            </span>
          )}
        </div>

        <div className="mt-auto pt-2.5">
          <div
            className={cn(
              "flex items-start gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-bold leading-relaxed tabular-nums",
              isCleanBody
                ? "bg-green-soft text-green"
                : "border border-amber-line bg-amber-soft text-amber",
            )}
          >
            {isCleanBody ? (
              <Check
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
            )}
            <span className="min-w-0 line-clamp-2">{normalizedReason}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

/**
 * Geometry-matched placeholder card reserving exact `CarCard` dimensions during
 * lazy dataset loading so results mount without CLS.
 */
export function CarCardSkeleton({ className }: CarCardSkeletonProps) {
  return (
    <Card
      padding="none"
      aria-hidden="true"
      className={cn(CARD_SHELL_CLASS, className)}
    >
      <div className="relative grid h-[108px] place-items-center border-b border-line/70 bg-paper">
        <span className="block h-10 w-36 animate-pulse rounded-full bg-paper-subtle" />
        <span className="absolute top-2.5 start-2.5 block h-5 w-14 animate-pulse rounded-full bg-paper-subtle" />
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="w-4/5">
              <Skeleton shape="line" />
            </div>
            <div className="w-3/4">
              <Skeleton shape="line" />
            </div>
            <div className="w-1/2">
              <Skeleton shape="line" />
            </div>
          </div>
          <span className="block h-12 w-[26px] shrink-0 animate-pulse rounded-sm bg-paper-subtle" />
        </div>
        <span className="mt-3.5 block h-6 w-28 animate-pulse rounded-sm bg-paper-subtle" />
        <span className="mt-3 block h-8 w-full animate-pulse rounded-sm bg-paper-subtle" />
      </div>
    </Card>
  );
}
