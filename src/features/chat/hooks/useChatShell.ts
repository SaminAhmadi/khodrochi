"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CarRepository } from "@/data/repositories/carRepository";
import { LocalStorageChatHistoryRepository, type ChatHistoryRepository } from "@/data/repositories/chatHistory";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";
import { prefersReducedMotion } from "@/lib/motion";
import { searchFiltersSchema } from "@/lib/schemas/car.schema";
import { MAX_USER_MESSAGE_LENGTH, type ChatMessage, type ChatSession } from "@/lib/schemas/chat.schema";
import { CHAT_ERROR_COPY, type MockReply } from "../constants";
import {
  applyInFlightFilterEdit,
  buildInitialReplyMeta,
  buildPersistedBaseSession,
  createStreamingPlaceholder,
  replaceMessageFilters,
  streamWords,
  withAssistantReply,
  type ActiveStreamSnapshot,
} from "../lib/sessionHelpers";
import { createHistoryStore } from "../store/historyStore";

export type ChatErrorState = {
  failedPrompt: string;
  message: string;
};

export type UseChatShellOptions = {
  repository?: ChatHistoryRepository;
  carRepository?: CarRepository;
  referenceDate?: Date;
  streamDelayMs?: number;
  responder?: (prompt: string) => Promise<MockReply>;
};

const DEFAULT_WORD_DELAY_MS = 28;
const EMPTY_LIVE_IDS: ReadonlySet<string> = new Set();

async function defaultResponder(prompt: string): Promise<MockReply> {
  const { buildMockReply } = await import("../lib/mockResponder");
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
  const [liveMessageIds, setLiveMessageIds] = useState<ReadonlySet<string>>(EMPTY_LIVE_IDS);
  const [isBusy, setIsBusy] = useState(false);
  const [errorState, setErrorState] = useState<ChatErrorState | null>(null);
  const runIdRef = useRef(0);
  const busyRef = useRef(false);
  const activeStreamRef = useRef<ActiveStreamSnapshot | null>(null);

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
        const partial = withAssistantReply(inFlight.base, inFlight.template, inFlight.assembled, "error", inFlight.meta);
        repo.save(partial);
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
    async (runId: number, prompt: string, base: ChatSession, template: ChatMessage) => {
      const { intent, reply, filters } = await responder(prompt);
      if (runIdRef.current !== runId) return;

      const initialMeta = buildInitialReplyMeta(intent, filters);
      activeStreamRef.current = {
        base: activeStreamRef.current?.base ?? base,
        template,
        assembled: "",
        meta: initialMeta,
      };

      const delay = options.streamDelayMs ?? (prefersReducedMotion() ? 0 : DEFAULT_WORD_DELAY_MS);
      const completed = await streamWords(
        reply,
        delay,
        () => runIdRef.current !== runId,
        (assembled, isLast) => {
          const current = activeStreamRef.current;
          const latestBase = current?.base ?? base;
          const latestMeta = current?.meta ?? initialMeta;
          activeStreamRef.current = { base: latestBase, template, assembled, meta: latestMeta };
          const status = isLast ? "complete" : "streaming";
          setLiveSession(withAssistantReply(latestBase, template, assembled, status, latestMeta));
        },
      );
      if (!completed) return;

      const finished = activeStreamRef.current;
      activeStreamRef.current = null;
      const finalSession = withAssistantReply(
        finished?.base ?? base,
        template,
        reply,
        "complete",
        finished?.meta ?? initialMeta,
      );
      repo.save(finalSession);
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
      const existing = activeSessionId ? sessions.find((s) => s.id === activeSessionId) ?? null : null;
      const base = buildPersistedBaseSession(existing, prompt, now, Boolean(sendOpts?.reuseLastUserMessage));
      const template = createStreamingPlaceholder(now);

      repo.save(base);
      store.refresh();
      activeStreamRef.current = { base, template, assembled: "" };

      setErrorState(null);
      setIsBusy(true);
      setActiveSessionId(base.id);
      setLiveMessageIds((prev) => new Set(prev).add(template.id));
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

  const updateMessageFilters = useCallback(
    (messageId: string, nextCriteria: SearchFilterCriteria) => {
      const parsed = searchFiltersSchema.safeParse(nextCriteria);
      if (!parsed.success) return;

      const inFlight = activeStreamRef.current;
      if (inFlight && inFlight.base.id === activeSessionId) {
        const streamEdit = applyInFlightFilterEdit(inFlight, messageId, parsed.data);
        if (streamEdit) {
          activeStreamRef.current = streamEdit.nextStream;
          if (streamEdit.persistedBase) {
            repo.save(streamEdit.persistedBase);
            store.refresh();
          }
          setLiveSession(streamEdit.livePreview);
          return;
        }
      }

      if (!activeSessionId) return;
      const target = savedSessions.find((s) => s.id === activeSessionId);
      const updated = target ? replaceMessageFilters(target, messageId, parsed.data) : null;
      if (!updated) return;

      repo.save(updated);
      store.refresh();
    },
    [activeSessionId, repo, savedSessions, store],
  );

  const retryLastError = useCallback(() => {
    if (!errorState || busyRef.current) return;
    const prompt = errorState.failedPrompt;
    setErrorState(null);
    void sendMessage(prompt, { reuseLastUserMessage: true });
  }, [errorState, sendMessage]);

  const startNewChat = useCallback(() => {
    abortActiveRun(true);
    setLiveMessageIds(EMPTY_LIVE_IDS);
    setActiveSessionId(null);
  }, [abortActiveRun]);

  const selectSession = useCallback(
    (id: string) => {
      if (id === activeSessionId) return;
      abortActiveRun(true);
      setLiveMessageIds(EMPTY_LIVE_IDS);
      setActiveSessionId(id);
    },
    [abortActiveRun, activeSessionId],
  );

  const deleteSession = useCallback(
    (id: string) => {
      if (activeSessionId === id) {
        abortActiveRun(false);
        setLiveMessageIds(EMPTY_LIVE_IDS);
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
    liveMessageIds,
    isChatting: activeSession !== null,
    isBusy,
    errorState,
    sendMessage,
    updateMessageFilters,
    retryLastError,
    startNewChat,
    selectSession,
    deleteSession,
  };
}
