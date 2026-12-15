import { z } from "zod";
import {
  chatSessionSchema,
  type ChatSession,
} from "@/lib/schemas/chat.schema";

export const CHAT_HISTORY_STORAGE_KEY = "khodrochi:chat-history:v1";
export const MAX_STORED_SESSIONS = 30;

/**
 * Storage contract for chat history (PRD FR-4 / Decision D2).
 * Phase 1 uses localStorage; Phase 2 can swap in an API-backed implementation
 * without modifying UI components.
 */
export interface ChatHistoryRepository {
  list(): ChatSession[];
  getById(id: string): ChatSession | null;
  save(session: ChatSession): ChatSession;
  remove(id: string): void;
  clear(): void;
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function sortByRecent(sessions: ChatSession[]): ChatSession[] {
  return [...sessions].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );
}

export class LocalStorageChatHistoryRepository implements ChatHistoryRepository {
  private readonly storage: StorageLike | null;
  private readonly key: string;

  constructor(
    storage?: StorageLike | null,
    key: string = CHAT_HISTORY_STORAGE_KEY,
  ) {
    this.storage =
      storage !== undefined
        ? storage
        : typeof window !== "undefined"
          ? window.localStorage
          : null;
    this.key = key;
  }

  list(): ChatSession[] {
    if (!this.storage) {
      return [];
    }

    const raw = this.storage.getItem(this.key);
    if (!raw) {
      return [];
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      return [];
    }

    const arrayCheck = z.array(z.unknown()).safeParse(parsedJson);
    if (!arrayCheck.success) {
      return [];
    }

    // Parse entries individually so a single malformed legacy record cannot drop valid chats.
    const validSessions: ChatSession[] = [];
    for (const item of arrayCheck.data) {
      const result = chatSessionSchema.safeParse(item);
      if (result.success) {
        validSessions.push(result.data);
      }
    }

    return sortByRecent(validSessions);
  }

  getById(id: string): ChatSession | null {
    return this.list().find((session) => session.id === id) ?? null;
  }

  save(session: ChatSession): ChatSession {
    const validated = chatSessionSchema.parse(session);
    const existing = this.list().filter((item) => item.id !== validated.id);
    const next = sortByRecent([validated, ...existing]).slice(
      0,
      MAX_STORED_SESSIONS,
    );

    this.write(next);
    return validated;
  }

  remove(id: string): void {
    const remaining = this.list().filter((session) => session.id !== id);
    this.write(remaining);
  }

  clear(): void {
    this.storage?.removeItem(this.key);
  }

  private write(sessions: ChatSession[]): void {
    if (!this.storage) {
      return;
    }

    try {
      this.storage.setItem(this.key, JSON.stringify(sessions));
    } catch {
      // Storage quota exceeded or restricted browsing mode: fail without crashing UI.
    }
  }
}
