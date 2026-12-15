import { AlertCircle } from "lucide-react";
import { BrandMark } from "@/components/ui/atoms/Avatar";
import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/lib/schemas/chat.schema";
import { CHAT_ABORTED_LABEL } from "../constants";

export type MessageBubbleProps = {
  message: ChatMessage;
};

export function MessageBubble({ message }: MessageBubbleProps) {
  if (message.role === "user") {
    return (
      <div className="max-w-[85%] self-start whitespace-pre-wrap break-words [overflow-wrap:anywhere] rounded-md rounded-es-[6px] bg-ink px-4 py-3 text-sm font-medium leading-relaxed text-card shadow-sm sm:max-w-[78%] sm:text-[15px]">
        {message.content}
      </div>
    );
  }

  const isStreaming = message.status === "streaming";
  const isError = message.status === "error";
  const isWaitingForFirstToken = isStreaming && message.content.length === 0;

  return (
    <div className="flex items-start gap-3">
      <BrandMark size="sm" className="mt-0.5" />
      <div className="min-w-0 flex-1 text-sm leading-8 text-ink sm:text-[15px]">
        {isWaitingForFirstToken ? (
          <p className="text-xs font-semibold text-muted">در حال بررسی…</p>
        ) : (
          <p
            className={cn(
              "m-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere]",
              isStreaming && "khodrochi-stream-cursor",
            )}
          >
            {message.content}
          </p>
        )}
        {isError && (
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {CHAT_ABORTED_LABEL}
          </p>
        )}
      </div>
    </div>
  );
}
