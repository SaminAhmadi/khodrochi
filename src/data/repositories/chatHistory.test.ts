import { describe, expect, it } from "vitest";
import type { ChatSession } from "@/lib/schemas/chat.schema";
import {
  CHAT_HISTORY_STORAGE_KEY,
  LocalStorageChatHistoryRepository,
  MAX_STORED_SESSIONS,
} from "./chatHistory";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

function makeSession(id: string, updatedAt: string): ChatSession {
  return {
    id,
    title: `گفتگوی ${id}`,
    createdAt: "2026-12-15T08:00:00.000Z",
    updatedAt,
    messages: [
      {
        id: `${id}-m1`,
        role: "user",
        content: "۲۰۷ اتومات",
        createdAt: updatedAt,
        status: "complete",
      },
    ],
  };
}

describe("LocalStorageChatHistoryRepository", () => {
  it("saves, lists newest first, retrieves by id, and removes sessions", () => {
    const repo = new LocalStorageChatHistoryRepository(createMemoryStorage());

    const older = makeSession("s1", "2026-12-15T09:00:00.000Z");
    const newer = makeSession("s2", "2026-12-15T10:00:00.000Z");

    repo.save(older);
    repo.save(newer);

    expect(repo.list().map((s) => s.id)).toEqual(["s2", "s1"]);
    expect(repo.getById("s1")?.title).toBe("گفتگوی s1");

    repo.remove("s2");
    expect(repo.list().map((s) => s.id)).toEqual(["s1"]);

    repo.clear();
    expect(repo.list()).toEqual([]);
  });

  it("recovers gracefully from corrupted JSON and drops malformed entries while keeping valid ones", () => {
    const memory = createMemoryStorage();
    memory.setItem(CHAT_HISTORY_STORAGE_KEY, "{not valid json");
    const repo = new LocalStorageChatHistoryRepository(memory);
    expect(repo.list()).toEqual([]);

    const valid = makeSession("good", "2026-12-15T10:00:00.000Z");
    memory.setItem(
      CHAT_HISTORY_STORAGE_KEY,
      JSON.stringify([valid, { id: "", broken: true }]),
    );
    expect(repo.list().map((s) => s.id)).toEqual(["good"]);
  });

  it("caps stored sessions at MAX_STORED_SESSIONS keeping the most recent ones", () => {
    const repo = new LocalStorageChatHistoryRepository(createMemoryStorage());

    for (let i = 0; i < MAX_STORED_SESSIONS + 5; i++) {
      const minute = String(i).padStart(2, "0");
      repo.save(makeSession(`s-${i}`, `2026-12-15T10:${minute}:00.000Z`));
    }

    const sessions = repo.list();
    expect(sessions).toHaveLength(MAX_STORED_SESSIONS);
    expect(sessions[0]?.id).toBe(`s-${MAX_STORED_SESSIONS + 4}`);
  });
});
