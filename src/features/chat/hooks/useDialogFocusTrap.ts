"use client";

import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "button:not([disabled])",
  "[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export type UseDialogFocusTrapOptions = {
  open: boolean;
  containerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  paused?: boolean;
  restoreFocusRef?: RefObject<HTMLElement | null>;
  shouldRestoreFocusRef?: RefObject<boolean>;
};

function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

function handleTabTrap(
  event: KeyboardEvent,
  container: HTMLElement | null,
): void {
  const focusables = getFocusableElements(container);
  if (focusables.length === 0) {
    event.preventDefault();
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  const isInside = container?.contains(active) ?? false;

  if (event.shiftKey) {
    if (!isInside || active === first) {
      event.preventDefault();
      last.focus();
    }
    return;
  }

  if (!isInside || active === last) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * WCAG 2.4.3 modal dialog focus management: locks body scroll, moves focus in
 * on open, traps Tab/Shift+Tab inside the dialog, closes on Escape, and
 * restores focus to the trigger when dismissed.
 */
export function useDialogFocusTrap({
  open,
  containerRef,
  onClose,
  paused = false,
  restoreFocusRef,
  shouldRestoreFocusRef,
}: UseDialogFocusTrapOptions): void {
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const fallbackOpener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const restoreTarget = restoreFocusRef?.current ?? fallbackOpener;
    document.body.style.overflow = "hidden";

    getFocusableElements(containerRef.current)[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab") {
        handleTabTrap(event, containerRef.current);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);

      const shouldRestore = shouldRestoreFocusRef?.current ?? true;
      if (shouldRestoreFocusRef) {
        shouldRestoreFocusRef.current = true;
      }
      if (shouldRestore) {
        restoreTarget?.focus();
      }
    };
  }, [open, containerRef, onClose, restoreFocusRef, shouldRestoreFocusRef]);
}
