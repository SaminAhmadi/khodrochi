"use client";

import { MessageSquare, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ChatSession } from "@/lib/schemas/chat.schema";

export type SessionListItemProps = {
  session: ChatSession;
  isActive: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
};

export function SessionListItem({
  session,
  isActive,
  onSelect,
  onDelete,
}: SessionListItemProps) {
  return (
    <li
      className={cn(
        "group flex items-center gap-1 rounded-sm transition-colors duration-150",
        isActive ? "bg-blue-soft text-blue" : "text-ink hover:bg-paper",
      )}
    >
      <button
        type="button"
        data-session-id={session.id}
        aria-current={isActive ? "page" : undefined}
        onClick={() => onSelect(session.id)}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 ps-3 pe-1 text-start text-sm font-semibold cursor-pointer"
      >
        <MessageSquare
          className={cn(
            "h-4 w-4 shrink-0",
            isActive ? "text-blue" : "text-muted",
          )}
          aria-hidden="true"
        />
        <span className="truncate">{session.title}</span>
      </button>
      <button
        type="button"
        aria-label={`حذف گفتگوی ${session.title}`}
        onClick={() => onDelete(session.id)}
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-muted opacity-80 transition-colors hover:bg-danger-soft hover:text-danger hover:opacity-100 cursor-pointer"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );
}
