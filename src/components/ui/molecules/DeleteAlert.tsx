"use client";

import { useEffect, useId, useRef } from "react";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "../atoms/Button";

export type DeleteAlertProps = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  description?: string;
  itemLabel?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  className?: string;
};

const CLOSE_REASON_CONFIRM = "confirm";
const CLOSE_REASON_CANCEL = "cancel";
const CLOSE_REASON_PROGRAMMATIC = "programmatic";

const DEFAULT_TITLE = "حذف این گفتگو؟";
const DEFAULT_DESCRIPTION =
  "این گفتگو و همه پیام‌های آن از این مرورگر پاک می‌شود و قابل بازگردانی نیست.";
const DEFAULT_CONFIRM_LABEL = "حذف گفتگو";
const DEFAULT_CANCEL_LABEL = "انصراف";

function isPointerOutsideDialog(
  event: PointerEvent,
  dialog: HTMLDialogElement,
): boolean {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

// Fallback for browsers without native `closedby="any"` (e.g., Safari).
function attachBackdropDismissFallback(dialog: HTMLDialogElement): () => void {
  const supportsClosedBy =
    typeof HTMLDialogElement !== "undefined" &&
    "closedBy" in HTMLDialogElement.prototype;
  if (supportsClosedBy) {
    return () => {};
  }

  let pressedOutside = false;
  const handlePointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !dialog.open) {
      pressedOutside = false;
      return;
    }
    pressedOutside = isPointerOutsideDialog(event, dialog);
  };
  const handlePointerUp = (event: PointerEvent) => {
    if (!pressedOutside || !dialog.open) return;
    pressedOutside = false;
    if (isPointerOutsideDialog(event, dialog)) {
      dialog.close();
    }
  };

  dialog.addEventListener("pointerdown", handlePointerDown);
  dialog.addEventListener("pointerup", handlePointerUp);
  return () => {
    dialog.removeEventListener("pointerdown", handlePointerDown);
    dialog.removeEventListener("pointerup", handlePointerUp);
  };
}

/**
 * Reusable destructive confirmation dialog built on native `<dialog>`
 * (`showModal()` top layer, `closedby="any"` + Safari pointer fallback, and
 * initial focus on the safe cancel action).
 */
export function DeleteAlert({
  open,
  onConfirm,
  onCancel,
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  itemLabel,
  confirmLabel = DEFAULT_CONFIRM_LABEL,
  cancelLabel = DEFAULT_CANCEL_LABEL,
  className,
}: DeleteAlertProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);
  const openRef = useRef(open);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    openRef.current = open;
    onCancelRef.current = onCancel;
  }, [open, onCancel]);

  // Sync controlled `open` prop with native top-layer `<dialog>` state.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.returnValue = "";
        dialog.showModal();
      }
      // Always place initial focus on the safe action to prevent accidental confirms.
      cancelButtonRef.current?.focus();
    } else if (dialog.open) {
      dialog.close(CLOSE_REASON_PROGRAMMATIC);
    }
  }, [open]);

  // Handle native close (Esc / closedby backdrop) and Safari backdrop fallback.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      const reason = dialog.returnValue;
      dialog.returnValue = "";
      const handledExplicitly =
        reason === CLOSE_REASON_CONFIRM ||
        reason === CLOSE_REASON_CANCEL ||
        reason === CLOSE_REASON_PROGRAMMATIC;

      if (!handledExplicitly && openRef.current) {
        onCancelRef.current();
      }
    };

    dialog.addEventListener("close", handleClose);
    const detachBackdropFallback = attachBackdropDismissFallback(dialog);
    return () => {
      dialog.removeEventListener("close", handleClose);
      detachBackdropFallback();
    };
  }, []);

  function handleCancelClick() {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close(CLOSE_REASON_CANCEL);
    }
    onCancel();
  }

  function handleConfirmClick() {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close(CLOSE_REASON_CONFIRM);
    }
    onConfirm();
  }

  const closedByProp: Record<string, string> = { closedby: "any" };

  return (
    <dialog
      ref={dialogRef}
      {...closedByProp}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className={cn(
        "khodrochi-dialog m-auto w-[min(calc(100vw-2rem),400px)] max-w-none overflow-hidden rounded-lg border border-line bg-card p-5 text-start text-ink shadow-2xl",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-sm border border-danger/15 bg-danger-soft text-danger"
        >
          <Trash2 className="h-5 w-5" />
        </span>
        <h2
          id={titleId}
          className="text-base font-extrabold leading-snug text-ink"
        >
          {title}
        </h2>
      </div>

      <p
        id={descriptionId}
        className="mt-3 text-sm leading-relaxed text-muted"
      >
        {description}
      </p>

      {itemLabel && (
        <p className="mt-3 line-clamp-2 break-words [overflow-wrap:anywhere] rounded-sm border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink">
          «{itemLabel}»
        </p>
      )}

      <div className="mt-5 flex items-center gap-2.5 sm:justify-end">
        <Button
          ref={cancelButtonRef}
          variant="secondary"
          size="md"
          onClick={handleCancelClick}
          className="flex-1 sm:min-w-24 sm:flex-none"
        >
          {cancelLabel}
        </Button>
        <Button
          variant="danger"
          size="md"
          onClick={handleConfirmClick}
          className="flex-1 sm:min-w-28 sm:flex-none"
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
