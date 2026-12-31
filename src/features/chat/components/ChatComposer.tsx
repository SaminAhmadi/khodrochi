"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/atoms/Button";
import { BusyRing } from "@/components/ui/molecules/BusyRing";
import { MAX_USER_MESSAGE_LENGTH } from "@/lib/schemas/chat.schema";
import { useTypewriter } from "../hooks/useTypewriter";

const MAX_TEXTAREA_HEIGHT_PX = 160;

export type ChatComposerProps = {
  busy: boolean;
  animatePlaceholder: boolean;
  onSend: (text: string) => void;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
};

export function ChatComposer({
  busy,
  animatePlaceholder,
  onSend,
  inputRef,
}: ChatComposerProps) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const localInputRef = useRef<HTMLTextAreaElement | null>(null);
  const resolvedInputRef = inputRef ?? localInputRef;
  const wasBusyRef = useRef(busy);

  const placeholder = useTypewriter(
    !animatePlaceholder || busy || focused || value.length > 0,
  );

  // Auto-grow textarea up to ~6 lines, enabling vertical scroll only when needed.
  useEffect(() => {
    const el = resolvedInputRef.current;
    if (!el) return;

    el.style.height = "auto";
    if (el.scrollHeight > 0) {
      el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT_PX)}px`;
    }
    el.style.overflowY =
      el.scrollHeight > MAX_TEXTAREA_HEIGHT_PX ? "auto" : "hidden";
  }, [value, resolvedInputRef]);

  // Restore keyboard focus when busy finishes unless the user moved focus outside the composer.
  useEffect(() => {
    if (wasBusyRef.current && !busy) {
      const active = document.activeElement;
      const focusInComposerOrLost =
        !active ||
        active === document.body ||
        Boolean(formRef.current?.contains(active));
      if (focusInComposerOrLost) {
        resolvedInputRef.current?.focus();
      }
    }
    wasBusyRef.current = busy;
  }, [busy, resolvedInputRef]);

  const canSubmit = !busy && value.trim().length > 0;

  function submitMessage() {
    if (!canSubmit) return;
    const text = value.trim();
    setValue("");
    onSend(text);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submitMessage();
    }
  }

  return (
    <BusyRing busy={busy}>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="flex items-end gap-2 py-1.5 ps-3 pe-1.5"
      >
        <textarea
          ref={resolvedInputRef}
          rows={1}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          maxLength={MAX_USER_MESSAGE_LENGTH}
          autoComplete="off"
          disabled={busy}
          placeholder={placeholder}
          aria-label="پیام به خودروچی"
          className="min-h-11 min-w-0 flex-1 resize-none overflow-y-hidden bg-transparent py-2.5 text-sm leading-6 text-ink placeholder:text-muted outline-none focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-[15px]"
        />
        <Button
          type="submit"
          variant="primary"
          size="icon"
          disabled={!canSubmit}
          aria-label="ارسال پیام"
        >
          <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
        </Button>
      </form>
    </BusyRing>
  );
}
