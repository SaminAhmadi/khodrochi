"use client";

import { useCallback, useRef, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/atoms/Button";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/motion";
import type { Car } from "@/lib/schemas/car.schema";
import {
  CAR_CARD_GAP_PX,
  CAR_CARD_WIDTH_PX,
  CarCard,
  CarCardSkeleton,
} from "./CarCard";

export type CarCarouselItem = {
  readonly car: Car;
  readonly matchReason: string;
};

export type CarCarouselProps = {
  items: readonly CarCarouselItem[];
  loading?: boolean;
  skeletonCount?: number;
  ariaLabel?: string;
  className?: string;
};

const CARD_SCROLL_STEP_PX = CAR_CARD_WIDTH_PX + CAR_CARD_GAP_PX;
const DEFAULT_SKELETON_COUNT = 3;
const DEFAULT_ARIA_LABEL = "فهرست خودروهای یافت‌شده";
const LOADING_ARIA_LABEL = "در حال بارگذاری خودروها";

function resolveScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

/**
 * Horizontally scrollable, RTL scroll-snap car card track (PRD FR-23).
 * Provides a focusable scroll region (`tabIndex={0}`) with Arrow/Home/End keys
 * and 44×44 px step controls while keeping `min-w-0` containment at 360 px.
 */
export function CarCarousel({
  items,
  loading = false,
  skeletonCount = DEFAULT_SKELETON_COUNT,
  ariaLabel = DEFAULT_ARIA_LABEL,
  className,
}: CarCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollByStep = useCallback((direction: "next" | "prev") => {
    const track = trackRef.current;
    if (!track) return;

    // In modern RTL overflow containers, inline-start is right (0) and
    // advancing toward inline-end moves left (negative delta).
    const delta =
      direction === "next" ? -CARD_SCROLL_STEP_PX : CARD_SCROLL_STEP_PX;
    const behavior = resolveScrollBehavior();

    if (typeof track.scrollBy === "function") {
      track.scrollBy({ left: delta, behavior });
    } else {
      track.scrollLeft += delta;
    }
  }, []);

  const scrollToEdge = useCallback((edge: "start" | "end") => {
    const track = trackRef.current;
    if (!track) return;

    const targetLeft = edge === "start" ? 0 : -track.scrollWidth;
    const behavior = resolveScrollBehavior();

    if (typeof track.scrollTo === "function") {
      track.scrollTo({ left: targetLeft, behavior });
    } else {
      track.scrollLeft = targetLeft;
    }
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          scrollByStep("next");
          break;
        case "ArrowRight":
          event.preventDefault();
          scrollByStep("prev");
          break;
        case "Home":
          event.preventDefault();
          scrollToEdge("start");
          break;
        case "End":
          event.preventDefault();
          scrollToEdge("end");
          break;
      }
    },
    [scrollByStep, scrollToEdge],
  );

  if (loading) {
    const count = Math.max(1, skeletonCount);
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={LOADING_ARIA_LABEL}
        className={cn("min-w-0 w-full", className)}
      >
        <div className="flex gap-3 overflow-hidden py-1 ps-0.5 pe-0.5">
          {Array.from({ length: count }, (_, index) => (
            <CarCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  const showStepControls = items.length > 1;

  return (
    <div className={cn("min-w-0 w-full", className)}>
      {showStepControls && (
        <div className="mb-2 flex items-center justify-end gap-1.5">
          <Button
            variant="secondary"
            size="icon"
            aria-label="خودروی قبلی"
            onClick={() => scrollByStep("prev")}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label="خودروی بعدی"
            onClick={() => scrollByStep("next")}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}

      <div
        ref={trackRef}
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory rounded-md pb-3 pt-1 ps-0.5 pe-0.5 [scrollbar-width:thin]"
      >
        {items.map(({ car, matchReason }) => (
          <CarCard key={car.id} car={car} matchReason={matchReason} />
        ))}
      </div>
    </div>
  );
}
