import { describe, expect, it, vi } from "vitest";
import {
  CHAT_HISTORY_STORAGE_KEY,
  LocalStorageChatHistoryRepository,
} from "@/data/repositories/chatHistory";
import type { ChatSession } from "@/lib/schemas/chat.schema";
import { createHistoryStore } from "./historyStore";

function createMemoryRepo() {
  const backing = new Map<string, string>();
  return new LocalStorageChatHistoryRepository({
    getItem: (key) => backing.get(key) ?? null,
    setItem: (key, value) => {
      backing.set(key, value);
    },
    removeItem: (key) => {
      backing.delete(key);
    },
  });
}

function makeSession(id: string): ChatSession {
  return {
    id,
    title: "تارا اتومات",
    createdAt: "2026-12-15T10:00:00.000Z",
    updatedAt: "2026-12-15T10:00:00.000Z",
    messages: [
      {
        id: `m-${id}`,
        role: "user",
        content: "تارا اتومات",
        createdAt: "2026-12-15T10:00:00.000Z",
        status: "complete",
      },
    ],
  };
}

describe("createHistoryStore", () => {
  it("returns deterministic empty server snapshot and caches client snapshots", () => {
    const repo = createMemoryRepo();
    const store = createHistoryStore(repo);

    expect(store.getServerSnapshot()).toEqual([]);
    const snap1 = store.getSnapshot();
    const snap2 = store.getSnapshot();
    expect(snap1).toBe(snap2);
    expect(snap1).toEqual([]);
  });

  it("notifies listeners on matching storage events and storage clear, ignoring unrelated keys", () => {
    const repo = createMemoryRepo();
    const store = createHistoryStore(repo);
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);

    // Unrelated localStorage key must be ignored.
    window.dispatchEvent(
      new StorageEvent("storage", { key: "other:app:key" }),
    );
    expect(listener).not.toHaveBeenCalled();

    // Matching chat-history key triggers refresh + listener notification.
    repo.save(makeSession("chat-1"));
    window.dispatchEvent(
      new StorageEvent("storage", { key: CHAT_HISTORY_STORAGE_KEY }),
    );
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot()).toHaveLength(1);

    // storage.clear() emits key: null and must also refresh.
    repo.clear();
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(listener).toHaveBeenCalledTimes(2);
    expect(store.getSnapshot()).toEqual([]);

    unsubscribe();

    window.dispatchEvent(
      new StorageEvent("storage", { key: CHAT_HISTORY_STORAGE_KEY }),
    );
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
