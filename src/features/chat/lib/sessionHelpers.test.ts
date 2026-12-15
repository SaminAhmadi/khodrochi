import { describe, expect, it } from "vitest";
import type { ChatSession } from "@/lib/schemas/chat.schema";
import {
  buildPersistedBaseSession,
  buildSessionTitle,
  createStreamingPlaceholder,
  streamWords,
  withAssistantReply,
} from "./sessionHelpers";

describe("sessionHelpers", () => {
  it("truncates long session titles to 48 characters with ellipsis", () => {
    const longPrompt = "الف".repeat(60);
    const title = buildSessionTitle(longPrompt);
    expect(title).toHaveLength(49);
    expect(title.endsWith("…")).toBe(true);
  });

  it("creates a new persisted base session without a streaming placeholder", () => {
    const now = "2026-12-15T10:00:00.000Z";
    const session = buildPersistedBaseSession(
      null,
      "پژو ۲۰۷ اتومات",
      now,
      false,
    );

    expect(session.id.startsWith("chat-")).toBe(true);
    expect(session.messages).toHaveLength(1);
    expect(session.messages[0]?.role).toBe("user");
    expect(session.messages[0]?.status).toBe("complete");
  });

  it("reuses the last user turn on retry and drops any trailing error assistant message", () => {
    const existing: ChatSession = {
      id: "chat-1",
      title: "سؤال اول",
      createdAt: "2026-12-15T10:00:00.000Z",
      updatedAt: "2026-12-15T10:00:00.000Z",
      messages: [
        {
          id: "u-1",
          role: "user",
          content: "سؤال اول",
          createdAt: "2026-12-15T10:00:00.000Z",
          status: "complete",
        },
        {
          id: "a-1",
          role: "assistant",
          content: "پاسخ ناقص",
          createdAt: "2026-12-15T10:00:01.000Z",
          status: "error",
        },
      ],
    };

    const next = buildPersistedBaseSession(
      existing,
      "سؤال اول",
      "2026-12-15T10:01:00.000Z",
      true,
    );

    expect(next.messages).toHaveLength(1);
    expect(next.messages[0]?.id).toBe("u-1");
  });

  it("appends assistant replies via withAssistantReply without mutating baseSession", () => {
    const now = "2026-12-15T10:00:00.000Z";
    const base = buildPersistedBaseSession(null, "تارا", now, false);
    const template = createStreamingPlaceholder(now);
    const updated = withAssistantReply(base, template, "پاسخ نهایی", "complete", "qa");

    expect(base.messages).toHaveLength(1);
    expect(updated.messages).toHaveLength(2);
    expect(updated.messages[1]?.status).toBe("complete");
    expect(updated.messages[1]?.intent).toBe("qa");
  });

  it("streams words incrementally and halts immediately when cancelled", async () => {
    const chunks: string[] = [];
    let cancelled = false;

    const completed = await streamWords(
      "یک دو سه چهار",
      0,
      () => cancelled,
      (assembled) => {
        chunks.push(assembled);
        if (chunks.length === 2) {
          cancelled = true;
        }
      },
    );

    expect(completed).toBe(false);
    expect(chunks).toEqual(["یک", "یک دو"]);
  });
});
