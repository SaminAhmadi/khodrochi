import {
  CHAT_HISTORY_STORAGE_KEY,
  type ChatHistoryRepository,
} from "@/data/repositories/chatHistory";
import type { ChatSession } from "@/lib/schemas/chat.schema";

const EMPTY_SESSIONS: ChatSession[] = [];

export type ChatHistoryStore = {
  getSnapshot: () => ChatSession[];
  getServerSnapshot: () => ChatSession[];
  subscribe: (listener: () => void) => () => void;
  refresh: () => void;
};

/**
 * External store adapter for `useSyncExternalStore`, giving deterministic empty
 * SSR snapshots and automatic multi-tab synchronization over `localStorage`.
 */
export function createHistoryStore(
  repo: ChatHistoryRepository,
  storageKey: string = CHAT_HISTORY_STORAGE_KEY,
): ChatHistoryStore {
  let cached: ChatSession[] | null = null;
  const listeners = new Set<() => void>();

  const refresh = () => {
    cached = repo.list();
    for (const listener of listeners) {
      listener();
    }
  };

  const handleStorage = (event: StorageEvent) => {
    // Only react to our chat-history key or a full storage.clear() (key === null).
    if (event.key === null || event.key === storageKey) {
      refresh();
    }
  };

  return {
    getSnapshot: (): ChatSession[] => {
      if (cached === null) {
        cached = repo.list();
      }
      return cached;
    },
    getServerSnapshot: (): ChatSession[] => EMPTY_SESSIONS,
    subscribe: (listener: () => void) => {
      if (listeners.size === 0 && typeof window !== "undefined") {
        window.addEventListener("storage", handleStorage);
      }
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && typeof window !== "undefined") {
          window.removeEventListener("storage", handleStorage);
        }
      };
    },
    refresh,
  };
}
