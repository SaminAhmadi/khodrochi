import { searchFiltersSchema, type SearchFilters } from "@/lib/schemas/car.schema";
import type {
  ChatMessage,
  ChatMessageStatus,
  ChatSession,
  IntentKind,
} from "@/lib/schemas/chat.schema";

const MAX_TITLE_LENGTH = 48;

export type AssistantReplyMeta = {
  readonly intent?: IntentKind;
  readonly filters?: SearchFilters;
  readonly originalFilters?: SearchFilters;
};

export type ActiveStreamSnapshot = {
  readonly base: ChatSession;
  readonly template: ChatMessage;
  readonly assembled: string;
  readonly meta?: AssistantReplyMeta;
};

export type StreamFilterEditResult = {
  readonly nextStream: ActiveStreamSnapshot;
  readonly persistedBase: ChatSession | null;
  readonly livePreview: ChatSession;
};

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function buildSessionTitle(prompt: string): string {
  const trimmed = prompt.trim();
  return trimmed.length > MAX_TITLE_LENGTH
    ? `${trimmed.slice(0, MAX_TITLE_LENGTH)}…`
    : trimmed;
}

export function wait(ms: number): Promise<void> {
  return ms <= 0
    ? Promise.resolve()
    : new Promise((resolve) => setTimeout(resolve, ms));
}

export function createStreamingPlaceholder(now: string): ChatMessage {
  return {
    id: createId("ai"),
    role: "assistant",
    content: "",
    createdAt: now,
    status: "streaming",
  };
}

export function buildInitialReplyMeta(
  intent: IntentKind,
  filters?: SearchFilters,
): AssistantReplyMeta {
  const parsed =
    filters !== undefined ? searchFiltersSchema.parse(filters) : undefined;
  return {
    intent,
    filters: parsed,
    originalFilters: parsed,
  };
}

/**
 * Builds the persistable session snapshot containing the user's turn (without
 * any transient streaming placeholder). When retrying after an error, reuses
 * the existing user turn and drops any trailing failed assistant bubble.
 */
export function buildPersistedBaseSession(
  existing: ChatSession | null,
  prompt: string,
  now: string,
  reuseLastUserMessage: boolean,
): ChatSession {
  if (existing && reuseLastUserMessage) {
    const lastMessage = existing.messages[existing.messages.length - 1];
    const cleanedMessages =
      lastMessage?.role === "assistant" && lastMessage.status === "error"
        ? existing.messages.slice(0, -1)
        : existing.messages;

    return { ...existing, updatedAt: now, messages: cleanedMessages };
  }

  const userMessage: ChatMessage = {
    id: createId("user"),
    role: "user",
    content: prompt,
    createdAt: now,
    status: "complete",
  };

  if (existing) {
    return {
      ...existing,
      updatedAt: now,
      messages: [...existing.messages, userMessage],
    };
  }

  return {
    id: createId("chat"),
    title: buildSessionTitle(prompt),
    createdAt: now,
    updatedAt: now,
    messages: [userMessage],
  };
}

export function withAssistantReply(
  baseSession: ChatSession,
  assistantTemplate: ChatMessage,
  content: string,
  status: ChatMessageStatus,
  meta?: AssistantReplyMeta,
): ChatSession {
  return {
    ...baseSession,
    updatedAt: new Date().toISOString(),
    messages: [
      ...baseSession.messages,
      {
        ...assistantTemplate,
        content,
        status,
        ...(meta?.intent !== undefined ? { intent: meta.intent } : {}),
        ...(meta?.filters !== undefined ? { filters: meta.filters } : {}),
        ...(meta?.originalFilters !== undefined
          ? { originalFilters: meta.originalFilters }
          : {}),
      },
    ],
  };
}

/**
 * Updates `filters` on a single assistant search message while keeping
 * `originalFilters` (Decision 0017) and `session.updatedAt` unchanged so chip
 * edits persist without reordering the sidebar underneath the user.
 */
export function replaceMessageFilters(
  session: ChatSession,
  messageId: string,
  nextFilters: SearchFilters,
): ChatSession | null {
  let matched = false;
  const messages = session.messages.map((message) => {
    if (message.id !== messageId || message.role !== "assistant") {
      return message;
    }
    matched = true;
    return {
      ...message,
      filters: nextFilters,
      originalFilters:
        message.originalFilters ?? message.filters ?? nextFilters,
    };
  });

  return matched ? { ...session, messages } : null;
}

/**
 * Applies a filter-chip edit when an assistant reply is currently streaming,
 * handling edits on either the in-flight message or an earlier message in `base`.
 */
export function applyInFlightFilterEdit(
  inFlight: ActiveStreamSnapshot,
  messageId: string,
  nextFilters: SearchFilters,
): StreamFilterEditResult | null {
  if (inFlight.template.id === messageId && inFlight.meta) {
    const nextMeta: AssistantReplyMeta = {
      ...inFlight.meta,
      filters: nextFilters,
    };
    return {
      nextStream: { ...inFlight, meta: nextMeta },
      persistedBase: null,
      livePreview: withAssistantReply(
        inFlight.base,
        inFlight.template,
        inFlight.assembled,
        "streaming",
        nextMeta,
      ),
    };
  }

  const updatedBase = replaceMessageFilters(
    inFlight.base,
    messageId,
    nextFilters,
  );
  if (!updatedBase) return null;

  return {
    nextStream: { ...inFlight, base: updatedBase },
    persistedBase: updatedBase,
    livePreview: withAssistantReply(
      updatedBase,
      inFlight.template,
      inFlight.assembled,
      "streaming",
      inFlight.meta,
    ),
  };
}

export async function streamWords(
  reply: string,
  delayMs: number,
  isCancelled: () => boolean,
  onChunk: (assembled: string, isLast: boolean) => void,
): Promise<boolean> {
  const words = reply.split(" ");
  let assembled = "";

  for (let i = 0; i < words.length; i += 1) {
    if (isCancelled()) return false;
    const isLast = i === words.length - 1;
    assembled = i === 0 ? words[i] : `${assembled} ${words[i]}`;
    onChunk(assembled, isLast);
    if (!isLast) await wait(delayMs);
  }

  return !isCancelled();
}
