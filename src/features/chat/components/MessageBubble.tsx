"use client";

import { useCallback } from "react";
import dynamic from "next/dynamic";
import { AlertCircle } from "lucide-react";
import { BrandMark } from "@/components/ui/atoms/Avatar";
import type { CarRepository } from "@/data/repositories/carRepository";
import type { SearchResultBlockProps } from "@/features/search";
import { cn } from "@/lib/cn";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import type { ChatMessage } from "@/lib/schemas/chat.schema";
import { CHAT_ABORTED_LABEL } from "../constants";

const SearchResultBlock = dynamic<SearchResultBlockProps>(
  () => import("@/features/search").then((mod) => mod.SearchResultBlock),
  {
    loading: () => (
      <div
        aria-hidden="true"
        className="min-h-[220px] animate-pulse rounded-md border border-line bg-card/60"
      />
    ),
  },
);

export type MessageBubbleProps = {
  message: ChatMessage;
  animateRoad?: boolean;
  carRepository?: CarRepository;
  referenceDate?: Date;
  onFiltersChange?: (
    messageId: string,
    nextFilters: SearchFilterCriteria,
  ) => void;
};

export function MessageBubble({
  message,
  animateRoad = false,
  carRepository,
  referenceDate,
  onFiltersChange,
}: MessageBubbleProps) {
  const handleFiltersChange = useCallback(
    (nextFilters: SearchFilterCriteria) => {
      onFiltersChange?.(message.id, nextFilters);
    },
    [message.id, onFiltersChange],
  );

  if (message.role === "user") {
    return (
      <div className="max-w-[85%] self-start whitespace-pre-wrap break-words [overflow-wrap:anywhere] rounded-md rounded-es-[6px] bg-ink px-4 py-3 text-sm font-medium leading-relaxed text-card shadow-sm sm:max-w-[78%] sm:text-[15px]">
        {message.content}
      </div>
    );
  }

  const isStreaming = message.status === "streaming";
  const isError = message.status === "error";
  const searchOriginalFilters = message.originalFilters ?? message.filters;
  const searchCurrentFilters = message.filters ?? message.originalFilters;
  const hasSearchBlock =
    message.intent === "search" &&
    searchOriginalFilters !== undefined &&
    searchCurrentFilters !== undefined;
  const isWaitingForFirstToken =
    isStreaming && message.content.length === 0 && !hasSearchBlock;

  const proseContent = (
    <div>
      {message.content.length > 0 && (
        <p
          className={cn(
            "m-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere]",
            isStreaming && "khodrochi-stream-cursor",
          )}
        >
          {message.content}
        </p>
      )}
      {isError && (
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {CHAT_ABORTED_LABEL}
        </p>
      )}
    </div>
  );

  return (
    <div className="flex min-w-0 items-start gap-3">
      <BrandMark size="sm" className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1 text-sm leading-8 text-ink sm:text-[15px]">
        {isWaitingForFirstToken ? (
          <p className="text-xs font-semibold text-muted">در حال بررسی…</p>
        ) : hasSearchBlock ? (
          <SearchResultBlock
            originalFilters={searchOriginalFilters}
            filters={searchCurrentFilters}
            onFiltersChange={handleFiltersChange}
            repository={carRepository}
            referenceDate={referenceDate}
            animateRoad={animateRoad}
            summary={
              message.content.length > 0 || isError ? proseContent : undefined
            }
          />
        ) : (
          proseContent
        )}
      </div>
    </div>
  );
}
