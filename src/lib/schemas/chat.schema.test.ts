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
      message: "   اتومات زیر ۴ میلیارد تو تهران   ",
    });

    expect(parsed).toEqual({
      message: "اتومات زیر ۴ میلیارد تو تهران",
      history: [],
    });
  });

  it("accepts messages up to 500 characters and rejects empty or longer messages", () => {
    expect(MAX_USER_MESSAGE_LENGTH).toBe(500);
    expect(chatRequestSchema.safeParse({ message: "   " }).success).toBe(false);
    expect(
      chatRequestSchema.safeParse({
        message: "ا".repeat(MAX_USER_MESSAGE_LENGTH),
      }).success,
    ).toBe(true);
    expect(
      chatRequestSchema.safeParse({
        message: "ا".repeat(MAX_USER_MESSAGE_LENGTH + 1),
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
  it("validates a persisted chat session with filters and originalFilters and keeps legacy records valid", () => {
    const result = chatSessionSchema.safeParse({
      id: "session-1",
      title: "جستجوی ۲۰۷ اتومات",
      createdAt: "2026-12-15T09:00:00.000Z",
      updatedAt: "2026-12-15T09:05:00.000Z",
      messages: [
        {
          id: "msg-1",
          role: "user",
          content: "۲۰۷ اتومات زیر ۴ میلیارد",
          createdAt: "2026-12-15T09:00:00.000Z",
        },
        {
          id: "msg-2",
          role: "assistant",
          content: "آگهی‌ها بررسی شدند.",
          createdAt: "2026-12-15T09:01:00.000Z",
          intent: "search",
          filters: { gearbox: "automatic" },
          originalFilters: {
            gearbox: "automatic",
            maxPriceToman: 4_000_000_000,
          },
        },
        {
          id: "msg-legacy",
          role: "assistant",
          content: "پیام قدیمی بدون originalFilters",
          createdAt: "2026-12-15T09:02:00.000Z",
          intent: "search",
          filters: { city: "تهران" },
        },
      ],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.messages[0]?.status).toBe("complete");
      expect(result.data.messages[1]?.originalFilters?.maxPriceToman).toBe(
        4_000_000_000,
      );
      expect(result.data.messages[2]?.originalFilters).toBeUndefined();
    }
  });
});
