"use client";

import { useEffect, useRef } from "react";
import { StateCard } from "@/components/ui/molecules/StateCard";
import type { CarRepository } from "@/data/repositories/carRepository";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import { prefersReducedMotion } from "@/lib/motion";
import type { ChatMessage } from "@/lib/schemas/chat.schema";
import type { ChatErrorState } from "../hooks/useChatShell";
import { MessageBubble } from "./MessageBubble";

export type MessageListProps = {
  messages: ChatMessage[];
  errorState: ChatErrorState | null;
  onRetry: () => void;
  liveMessageIds?: ReadonlySet<string>;
  carRepository?: CarRepository;
  referenceDate?: Date;
  onUpdateMessageFilters?: (
    messageId: string,
    nextFilters: SearchFilterCriteria,
  ) => void;
};

const AUTOSCROLL_THRESHOLD_PX = 120;

function isNearBottom(): boolean {
  if (typeof window === "undefined") return true;
  const doc = document.documentElement;
  const distanceFromBottom =
    doc.scrollHeight - (window.scrollY + window.innerHeight);
  return distanceFromBottom <= AUTOSCROLL_THRESHOLD_PX;
}

function findLatestCompletedAssistantText(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message.role === "assistant" && message.status === "complete") {
      return message.content;
    }
  }
  return "";
}

export function MessageList({
  messages,
  errorState,
  onRetry,
  liveMessageIds,
  carRepository,
  referenceDate,
  onUpdateMessageFilters,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);

  const lastMessage = messages[messages.length - 1];
  const isStreaming = lastMessage?.status === "streaming";
  const isNewTurnStart =
    lastMessage?.role === "user" ||
    (isStreaming && lastMessage.content.length === 0);
  const lastMessageScrollKey = lastMessage
    ? `${lastMessage.id}:${lastMessage.status}:${lastMessage.content.length}`
    : "";
  const latestCompletedAssistantText =
    findLatestCompletedAssistantText(messages);

  useEffect(() => {
    const handleScroll = () => {
      shouldAutoScrollRef.current = isNearBottom();
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isNewTurnStart) {
      shouldAutoScrollRef.current = true;
    }
    if (!shouldAutoScrollRef.current) return;

    const el = bottomRef.current;
    if (!el || typeof el.scrollIntoView !== "function") return;

    // Avoid restarting smooth scroll ~35x/sec during token streaming (INP/jank),
    // and depend only on turn/stream progression so chip edits never jump scroll.
    const behavior =
      isStreaming || prefersReducedMotion() ? "auto" : "smooth";
    el.scrollIntoView({ behavior });
  }, [
    messages.length,
    lastMessageScrollKey,
    errorState,
    isNewTurnStart,
    isStreaming,
  ]);

  return (
    <>
      <section
        aria-label="متن گفتگو"
        aria-busy={isStreaming || undefined}
        className="flex flex-1 flex-col gap-5 pb-6"
      >
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            animateRoad={liveMessageIds?.has(message.id) ?? false}
            carRepository={carRepository}
            referenceDate={referenceDate}
            onFiltersChange={onUpdateMessageFilters}
          />
        ))}

        {errorState && (
          <StateCard
            variant="error"
            title="پاسخی دریافت نشد"
            description={errorState.message}
            actionLabel="تلاش دوباره"
            onAction={onRetry}
            className="mt-1"
          />
        )}

        <div ref={bottomRef} aria-hidden="true" />
      </section>

      {/* Announce only completed assistant replies so screen readers are not spammed per word. */}
      <div
        role="status"
        data-testid="chat-live-region"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {latestCompletedAssistantText}
      </div>
    </>
  );
}
