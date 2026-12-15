"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  LocalStorageChatHistoryRepository,
  type ChatHistoryRepository,
} from "@/data/repositories/chatHistory";
import { prefersReducedMotion } from "@/lib/motion";
import {
  MAX_USER_MESSAGE_LENGTH,
  type ChatMessage,
  type ChatSession,
  type IntentKind,
} from "@/lib/schemas/chat.schema";
import {
  buildMockReply,
  CHAT_ERROR_COPY,
  type MockReply,
} from "../constants";
import {
  buildPersistedBaseSession,
  createStreamingPlaceholder,
  streamWords,
  withAssistantReply,
} from "../lib/sessionHelpers";
import { createHistoryStore } from "../store/historyStore";

export type ChatErrorState = {
  failedPrompt: string;
  message: string;
};

export type UseChatShellOptions = {
  repository?: ChatHistoryRepository;
  streamDelayMs?: number;
  responder?: (prompt: string) => Promise<MockReply>;
};

type ActiveStream = {
  base: ChatSession;
  template: ChatMessage;
  assembled: string;
  intent?: IntentKind;
};

const DEFAULT_WORD_DELAY_MS = 28;

async function defaultResponder(prompt: string): Promise<MockReply> {
  return buildMockReply(prompt);
}

export function useChatShell(options: UseChatShellOptions = {}) {
  const repo = useMemo(
    () => options.repository ?? new LocalStorageChatHistoryRepository(),
    [options.repository],
  );
  const store = useMemo(() => createHistoryStore(repo), [repo]);
  const responder = options.responder ?? defaultResponder;

  const savedSessions = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );

  const [liveSession, setLiveSession] = useState<ChatSession | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [errorState, setErrorState] = useState<ChatErrorState | null>(null);
  const runIdRef = useRef(0);
  const busyRef = useRef(false);
  const activeStreamRef = useRef<ActiveStream | null>(null);

  useEffect(() => () => {
    runIdRef.current += 1;
  }, []);

  const sessions = useMemo(() => {
    if (!liveSession) return savedSessions;
    return [liveSession, ...savedSessions.filter((s) => s.id !== liveSession.id)];
  }, [liveSession, savedSessions]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId],
  );

  const abortActiveRun = useCallback(
    (persistPartial: boolean) => {
      runIdRef.current += 1;
      const inFlight = activeStreamRef.current;
      activeStreamRef.current = null;

      if (persistPartial && inFlight && inFlight.assembled.length > 0) {
        repo.save(
          withAssistantReply(
            inFlight.base,
            inFlight.template,
            inFlight.assembled,
            "error",
            inFlight.intent,
          ),
        );
        store.refresh();
      }

      busyRef.current = false;
      setLiveSession(null);
      setErrorState(null);
      setIsBusy(false);
    },
    [repo, store],
  );

  const executeAssistantTurn = useCallback(
    async (
      runId: number,
      prompt: string,
      base: ChatSession,
      template: ChatMessage,
    ) => {
      const { intent, reply } = await responder(prompt);
      if (runIdRef.current !== runId) return;

      const delay =
        options.streamDelayMs ?? (prefersReducedMotion() ? 0 : DEFAULT_WORD_DELAY_MS);
      const completed = await streamWords(
        reply,
        delay,
        () => runIdRef.current !== runId,
        (assembled, isLast) => {
          activeStreamRef.current = { base, template, assembled, intent };
          const status = isLast ? "complete" : "streaming";
          setLiveSession(withAssistantReply(base, template, assembled, status, intent));
        },
      );
      if (!completed) return;

      activeStreamRef.current = null;
      repo.save(withAssistantReply(base, template, reply, "complete", intent));
      store.refresh();
      setLiveSession(null);
    },
    [options.streamDelayMs, repo, responder, store],
  );

  const sendMessage = useCallback(
    async (rawText: string, sendOpts?: { reuseLastUserMessage?: boolean }) => {
      const prompt = rawText.trim().slice(0, MAX_USER_MESSAGE_LENGTH);
      if (!prompt || busyRef.current) return;

      busyRef.current = true;
      const runId = ++runIdRef.current;
      const now = new Date().toISOString();
      const existing = activeSessionId
        ? sessions.find((s) => s.id === activeSessionId) ?? null
        : null;
      const base = buildPersistedBaseSession(
        existing,
        prompt,
        now,
        Boolean(sendOpts?.reuseLastUserMessage),
      );
      const template = createStreamingPlaceholder(now);

      // Save user turn immediately so mid-stream switches never drop it (B1).
      repo.save(base);
      store.refresh();
      activeStreamRef.current = { base, template, assembled: "" };

      setErrorState(null);
      setIsBusy(true);
      setActiveSessionId(base.id);
      setLiveSession(withAssistantReply(base, template, "", "streaming"));

      try {
        await executeAssistantTurn(runId, prompt, base, template);
      } catch {
        if (runIdRef.current !== runId) return;
        activeStreamRef.current = null;
        setLiveSession(null);
        setErrorState({ failedPrompt: prompt, message: CHAT_ERROR_COPY });
      } finally {
        if (runIdRef.current === runId) {
          busyRef.current = false;
          setIsBusy(false);
        }
      }
    },
    [activeSessionId, executeAssistantTurn, repo, sessions, store],
  );

  const retryLastError = useCallback(() => {
    if (!errorState || busyRef.current) return;
    const prompt = errorState.failedPrompt;
    setErrorState(null);
    void sendMessage(prompt, { reuseLastUserMessage: true });
  }, [errorState, sendMessage]);

  const startNewChat = useCallback(() => {
    abortActiveRun(true);
    setActiveSessionId(null);
  }, [abortActiveRun]);

  const selectSession = useCallback(
    (id: string) => {
      if (id === activeSessionId) return;
      abortActiveRun(true);
      setActiveSessionId(id);
    },
    [abortActiveRun, activeSessionId],
  );

  const deleteSession = useCallback(
    (id: string) => {
      if (activeSessionId === id) {
        abortActiveRun(false);
        setActiveSessionId(null);
      }
      repo.remove(id);
      store.refresh();
    },
    [abortActiveRun, activeSessionId, repo, store],
  );

  return {
    sessions,
    activeSession,
    isChatting: activeSession !== null,
    isBusy,
    errorState,
    sendMessage,
    retryLastError,
    startNewChat,
    selectSession,
    deleteSession,
  };
}
