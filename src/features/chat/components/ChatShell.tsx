"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  MotionConfig,
} from "framer-motion";
import { cn } from "@/lib/cn";
import {
  getGlideEasing,
  GLIDE_BEZIER,
  prefersReducedMotion,
} from "@/lib/motion";
import {
  useChatShell,
  type UseChatShellOptions,
} from "../hooks/useChatShell";
import { ChatComposer } from "./ChatComposer";
import { ChatSidebar } from "./ChatSidebar";
import { HeroGreeting, SuggestionGrid } from "./HeroGreeting";
import { MessageList } from "./MessageList";
import { Topbar } from "./Topbar";

export type ChatShellProps = {
  shellOptions?: UseChatShellOptions;
};

const GLIDE_DURATION_MS = 480;
const HERO_EXIT_TRANSITION = {
  duration: 0.18,
  ease: GLIDE_BEZIER,
} as const;

export function ChatShell({ shellOptions }: ChatShellProps) {
  const {
    sessions,
    activeSession,
    liveMessageIds,
    isChatting,
    isBusy,
    errorState,
    sendMessage,
    updateMessageFilters,
    retryLastError,
    startNewChat,
    selectSession,
    deleteSession,
  } = useChatShell(shellOptions);

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const composerWrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousComposerTopRef = useRef<number | null>(null);

  const handleToggleDesktopSidebar = useCallback(() => {
    setDesktopSidebarOpen((prev) => !prev);
  }, []);

  const handleOpenMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(true);
  }, []);

  const handleCloseMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(false);
  }, []);

  const handleSend = useCallback(
    (text: string) => {
      if (!isChatting && composerWrapRef.current) {
        previousComposerTopRef.current =
          composerWrapRef.current.getBoundingClientRect().top;
      }
      void sendMessage(text);
    },
    [isChatting, sendMessage],
  );

  const handleNewChat = useCallback(() => {
    previousComposerTopRef.current = null;
    startNewChat();
    inputRef.current?.focus();
  }, [startNewChat]);

  const handleDeleteSession = useCallback(
    (id: string) => {
      const deletingActive = activeSession?.id === id;
      deleteSession(id);
      if (deletingActive && !mobileSidebarOpen) {
        inputRef.current?.focus();
      }
    },
    [activeSession?.id, deleteSession, mobileSidebarOpen],
  );

  // Center-to-bottom FLIP glide on first send (PRD FR-2: < 600ms, skipped on reduced motion).
  useLayoutEffect(() => {
    if (!isChatting || previousComposerTopRef.current === null) {
      return;
    }

    const firstTop = previousComposerTopRef.current;
    previousComposerTopRef.current = null;

    const el = composerWrapRef.current;
    if (!el || typeof el.animate !== "function" || prefersReducedMotion()) {
      return;
    }

    const lastTop = el.getBoundingClientRect().top;
    const deltaY = firstTop - lastTop;
    if (Math.abs(deltaY) < 4) {
      return;
    }

    el.animate(
      [{ transform: `translateY(${deltaY}px)` }, { transform: "none" }],
      { duration: GLIDE_DURATION_MS, easing: getGlideEasing() },
    );
  }, [isChatting]);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <div className="khodrochi-lane-bg flex min-h-dvh bg-paper text-ink">
          <ChatSidebar
            sessions={sessions}
            activeSessionId={activeSession?.id ?? null}
            desktopOpen={desktopSidebarOpen}
            mobileOpen={mobileSidebarOpen}
            mobileTriggerRef={mobileMenuButtonRef}
            onCloseMobile={handleCloseMobileSidebar}
            onNewChat={handleNewChat}
            onSelectSession={selectSession}
            onDeleteSession={handleDeleteSession}
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar
              desktopSidebarOpen={desktopSidebarOpen}
              mobileSidebarOpen={mobileSidebarOpen}
              mobileMenuButtonRef={mobileMenuButtonRef}
              onToggleDesktopSidebar={handleToggleDesktopSidebar}
              onOpenMobileSidebar={handleOpenMobileSidebar}
              onNewChat={handleNewChat}
            />

            <main
              className={cn(
                "relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-6 pb-5 sm:px-6",
                isChatting ? "justify-between" : "justify-center",
              )}
            >
              <AnimatePresence initial={false} mode="popLayout">
                {!isChatting && (
                  <m.div
                    key="hero-greeting"
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={HERO_EXIT_TRANSITION}
                    className="w-full"
                  >
                    <HeroGreeting />
                  </m.div>
                )}
              </AnimatePresence>

              {isChatting && (
                <MessageList
                  messages={activeSession?.messages ?? []}
                  errorState={errorState}
                  onRetry={retryLastError}
                  liveMessageIds={liveMessageIds}
                  carRepository={shellOptions?.carRepository}
                  referenceDate={shellOptions?.referenceDate}
                  onUpdateMessageFilters={updateMessageFilters}
                />
              )}

              <div
                ref={composerWrapRef}
                className={cn(
                  "w-full",
                  isChatting && "sticky bottom-3 z-10 mt-auto",
                )}
              >
                <ChatComposer
                  busy={isBusy}
                  animatePlaceholder={!isChatting}
                  onSend={handleSend}
                  inputRef={inputRef}
                />
              </div>

              <AnimatePresence initial={false} mode="popLayout">
                {!isChatting && (
                  <m.div
                    key="suggestion-grid"
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={HERO_EXIT_TRANSITION}
                    className="w-full"
                  >
                    <SuggestionGrid disabled={isBusy} onSelect={handleSend} />
                  </m.div>
                )}
              </AnimatePresence>
            </main>
          </div>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}
