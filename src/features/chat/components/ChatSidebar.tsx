"use client";

import { useRef, useState, type RefObject } from "react";
import { MessageSquare, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/atoms/Badge";
import { Button } from "@/components/ui/atoms/Button";
import { DeleteAlert } from "@/components/ui/molecules/DeleteAlert";
import { toPersianDigits } from "@/lib/format/persian";
import type { ChatSession } from "@/lib/schemas/chat.schema";
import { useDialogFocusTrap } from "../hooks/useDialogFocusTrap";
import { SessionListItem } from "./SessionListItem";

type PendingDelete = {
  id: string;
  title: string;
  isMobile: boolean;
};

export type ChatSidebarProps = {
  sessions: ChatSession[];
  activeSessionId: string | null;
  desktopOpen: boolean;
  mobileOpen: boolean;
  mobileTriggerRef?: RefObject<HTMLButtonElement | null>;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
};

type SidebarBodyProps = {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onDismissMobile?: () => void;
  newChatButtonRef?: RefObject<HTMLButtonElement | null>;
};

function EmptyHistoryNotice() {
  return (
    <div className="mx-1.5 mt-2 rounded-md border border-dashed border-line bg-paper px-3.5 py-5 text-center">
      <MessageSquare
        className="mx-auto h-5 w-5 text-muted"
        aria-hidden="true"
      />
      <p className="mt-2 text-xs font-bold text-ink">
        هنوز گفتگویی ذخیره نشده
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        اولین سؤالت رو بپرس تا تاریخچه جستجوها همین‌جا ثبت بشه.
      </p>
    </div>
  );
}

function SidebarBody({
  sessions,
  activeSessionId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  onDismissMobile,
  newChatButtonRef,
}: SidebarBodyProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line p-3.5">
        <Button
          ref={newChatButtonRef}
          variant="primary"
          size="md"
          leadingIcon={<Plus className="h-4 w-4" />}
          onClick={onNewChat}
          className="flex-1"
        >
          گفتگوی جدید
        </Button>
        {onDismissMobile && (
          <Button
            variant="secondary"
            size="icon"
            onClick={onDismissMobile}
            aria-label="بستن تاریخچه گفتگوها"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <span className="text-xs font-bold text-muted">گفتگوهای اخیر</span>
        {sessions.length > 0 && (
          <Badge tone="neutral" className="tabular-nums">
            {toPersianDigits(sessions.length)}
          </Badge>
        )}
      </div>

      <nav
        aria-label="تاریخچه گفتگوها"
        className="flex-1 overflow-y-auto px-2.5 pb-4"
      >
        {sessions.length === 0 ? (
          <EmptyHistoryNotice />
        ) : (
          <ul className="flex flex-col gap-1">
            {sessions.map((session) => (
              <SessionListItem
                key={session.id}
                session={session}
                isActive={session.id === activeSessionId}
                onSelect={onSelectSession}
                onDelete={onDeleteSession}
              />
            ))}
          </ul>
        )}
      </nav>
    </div>
  );
}

function focusNeighborAfterDelete(
  container: HTMLElement | null,
  nextSessionId: string | null,
  fallbackButton: HTMLButtonElement | null,
): void {
  queueMicrotask(() => {
    if (nextSessionId && container) {
      const buttons = container.querySelectorAll<HTMLButtonElement>(
        "button[data-session-id]",
      );
      for (const button of buttons) {
        if (button.dataset.sessionId === nextSessionId) {
          button.focus();
          return;
        }
      }
    }
    fallbackButton?.focus();
  });
}

export function ChatSidebar({
  sessions,
  activeSessionId,
  desktopOpen,
  mobileOpen,
  mobileTriggerRef,
  onCloseMobile,
  onNewChat,
  onSelectSession,
  onDeleteSession,
}: ChatSidebarProps) {
  const desktopAsideRef = useRef<HTMLElement | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const desktopNewChatRef = useRef<HTMLButtonElement | null>(null);
  const mobileNewChatRef = useRef<HTMLButtonElement | null>(null);
  const shouldRestoreFocusRef = useRef(true);

  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);

  const isDeleteAlertOpen =
    deleteAlertOpen &&
    pendingDelete !== null &&
    sessions.some((item) => item.id === pendingDelete.id);

  useDialogFocusTrap({
    open: mobileOpen,
    containerRef: mobileDrawerRef,
    onClose: onCloseMobile,
    paused: isDeleteAlertOpen,
    restoreFocusRef: mobileTriggerRef,
    shouldRestoreFocusRef,
  });

  function handleMobileNewChat() {
    shouldRestoreFocusRef.current = false;
    onCloseMobile();
    onNewChat();
  }

  function handleMobileSelectSession(id: string) {
    shouldRestoreFocusRef.current = false;
    onCloseMobile();
    onSelectSession(id);
  }

  function requestDelete(id: string, isMobile: boolean) {
    const target = sessions.find((item) => item.id === id);
    if (!target) return;
    setPendingDelete({ id: target.id, title: target.title, isMobile });
    setDeleteAlertOpen(true);
  }

  function handleCancelDelete() {
    setDeleteAlertOpen(false);
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    const { id, isMobile } = pendingDelete;
    setDeleteAlertOpen(false);

    const index = sessions.findIndex((item) => item.id === id);
    const nextSessionId =
      sessions[index + 1]?.id ?? sessions[index - 1]?.id ?? null;
    onDeleteSession(id);

    // On desktop, deleting the active chat shifts focus to the composer instead.
    if (isMobile || id !== activeSessionId) {
      focusNeighborAfterDelete(
        isMobile ? mobileDrawerRef.current : desktopAsideRef.current,
        nextSessionId,
        isMobile ? mobileNewChatRef.current : desktopNewChatRef.current,
      );
    }
  }

  return (
    <>
      {desktopOpen && (
        <aside
          ref={desktopAsideRef}
          aria-label="نوار گفتگوها"
          className="hidden w-68 shrink-0 border-e border-line bg-card lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col"
        >
          <SidebarBody
            sessions={sessions}
            activeSessionId={activeSessionId}
            onNewChat={onNewChat}
            onSelectSession={onSelectSession}
            onDeleteSession={(id) => requestDelete(id, false)}
            newChatButtonRef={desktopNewChatRef}
          />
        </aside>
      )}

      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تاریخچه گفتگوها"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onCloseMobile();
            }
          }}
          className="fixed inset-0 z-40 flex bg-ink/45 backdrop-blur-[2px] lg:hidden"
        >
          <div
            ref={mobileDrawerRef}
            className="h-full w-72 max-w-[84vw] border-e border-line bg-card shadow-2xl"
          >
            <SidebarBody
              sessions={sessions}
              activeSessionId={activeSessionId}
              onNewChat={handleMobileNewChat}
              onSelectSession={handleMobileSelectSession}
              onDeleteSession={(id) => requestDelete(id, true)}
              onDismissMobile={onCloseMobile}
              newChatButtonRef={mobileNewChatRef}
            />
          </div>
        </div>
      )}

      <DeleteAlert
        open={isDeleteAlertOpen}
        itemLabel={pendingDelete?.title}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
