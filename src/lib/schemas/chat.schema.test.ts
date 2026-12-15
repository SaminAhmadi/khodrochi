import { describe, expect, it } from "vitest";
import {
  chatRequestSchema,
  chatSessionSchema,
  MAX_HISTORY_TURNS,
  MAX_USER_MESSAGE_LENGTH,
} from "./chat.schema";

describe("chatRequestSchema", () => {
  it("trims valid Persian user messages and defaults history to an empty array", () => {
    const parsed = chatRequestSchema.parse({
      message: "   اتومات زیر ۱ میلیارد تو تهران   ",
    });

    expect(parsed).toEqual({
      message: "اتومات زیر ۱ میلیارد تو تهران",
      history: [],
    });
  });

  it("rejects empty messages and messages longer than MAX_USER_MESSAGE_LENGTH", () => {
    expect(chatRequestSchema.safeParse({ message: "   " }).success).toBe(false);
    expect(
      chatRequestSchema.safeParse({
        message: "الف".repeat(MAX_USER_MESSAGE_LENGTH + 1),
      }).success,
    ).toBe(false);
  });

  it("rejects history exceeding MAX_HISTORY_TURNS", () => {
    const tooManyTurns = Array.from({ length: MAX_HISTORY_TURNS + 1 }, () => ({
      role: "user" as const,
      content: "سلام",
    }));

    expect(
      chatRequestSchema.safeParse({ message: "پژو ۲۰۷", history: tooManyTurns })
        .success,
    ).toBe(false);
  });
});

describe("chatSessionSchema", () => {
  it("validates a persisted chat session with optional assistant intent metadata", () => {
    const result = chatSessionSchema.safeParse({
      id: "session-1",
      title: "جستجوی ۲۰۷ اتومات",
      createdAt: "2026-12-15T09:00:00.000Z",
      updatedAt: "2026-12-15T09:05:00.000Z",
      messages: [
        {
          id: "msg-1",
          role: "user",
          content: "۲۰۷ اتومات زیر ۱ میلیارد",
          createdAt: "2026-12-15T09:00:00.000Z",
        },
        {
          id: "msg-2",
          role: "assistant",
          content: "۳ گزینه پیدا شد.",
          createdAt: "2026-12-15T09:01:00.000Z",
          intent: "search",
          filters: { gearbox: "automatic", maxPriceToman: 1_000_000_000 },
        },
      ],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.messages[0]?.status).toBe("complete");
    }
  });
});
