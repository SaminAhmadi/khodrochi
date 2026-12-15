import type {
  ChatMessage,
  ChatMessageStatus,
  ChatSession,
  IntentKind,
} from "@/lib/schemas/chat.schema";

const MAX_TITLE_LENGTH = 48;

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

    return {
      ...existing,
      updatedAt: now,
      messages: cleanedMessages,
    };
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
  intent?: IntentKind,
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
        intent,
      },
    ],
  };
}

/**
 * Streams a reply word-by-word, aborting promptly when `isCancelled()` flips.
 * Returns `true` if all words completed, `false` if interrupted.
 */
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
