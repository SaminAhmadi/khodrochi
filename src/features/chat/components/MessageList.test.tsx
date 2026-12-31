import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { searchFiltersSchema } from "@/lib/schemas/car.schema";
import type { ChatMessage } from "@/lib/schemas/chat.schema";
import { MessageList } from "./MessageList";

function makeMessage(
  id: string,
  role: "user" | "assistant",
  content: string,
  status: "streaming" | "complete" | "error" = "complete",
): ChatMessage {
  return {
    id,
    role,
    content,
    createdAt: "2026-12-15T10:00:00.000Z",
    status,
  };
}

describe("MessageList", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses auto scroll while streaming and skips autoscroll when user scrolled up (S5)", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 2000,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 800,
    });
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      writable: true,
      value: 1200,
    });

    const { rerender } = render(
      <MessageList
        messages={[
          makeMessage("u-1", "user", "سلام"),
          makeMessage("a-1", "assistant", "پاسخ", "streaming"),
        ]}
        errorState={null}
        onRetry={vi.fn()}
      />,
    );

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto" });
    scrollIntoView.mockClear();

    // User scrolls far above the bottom.
    window.scrollY = 200;
    fireEvent.scroll(window);

    rerender(
      <MessageList
        messages={[
          makeMessage("u-1", "user", "سلام"),
          makeMessage("a-1", "assistant", "پاسخ طولانی‌تر", "streaming"),
        ]}
        errorState={null}
        onRetry={vi.fn()}
      />,
    );

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("does not jump scroll to bottom when only message filters change on chip removal", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;

    const initialFilters = searchFiltersSchema.parse({
      city: "تهران",
      gearbox: "automatic",
    });
    const baseAssistant: ChatMessage = {
      ...makeMessage("a-1", "assistant", "نتایج بررسی شد.", "complete"),
      intent: "qa",
      filters: initialFilters,
      originalFilters: initialFilters,
    };

    const { rerender } = render(
      <MessageList
        messages={[makeMessage("u-1", "user", "اتومات تهران"), baseAssistant]}
        errorState={null}
        onRetry={vi.fn()}
      />,
    );

    scrollIntoView.mockClear();

    rerender(
      <MessageList
        messages={[
          makeMessage("u-1", "user", "اتومات تهران"),
          {
            ...baseAssistant,
            filters: searchFiltersSchema.parse({ gearbox: "automatic" }),
          },
        ]}
        errorState={null}
        onRetry={vi.fn()}
      />,
    );

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("applies overflow-wrap classes on user bubbles to prevent 360px overflow (S9)", () => {
    const longUrl = "https://divar.ir/v/very-long-unbroken-car-listing-slug-1234567890";
    render(
      <MessageList
        messages={[makeMessage("u-1", "user", longUrl)]}
        errorState={null}
        onRetry={vi.fn()}
      />,
    );

    const bubble = screen.getByText(longUrl);
    expect(bubble.className).toContain("break-words");
    expect(bubble.className).toContain("[overflow-wrap:anywhere]");
  });
});
