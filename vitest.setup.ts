import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom@26 does not implement HTMLDialogElement.showModal / close; shim them
// for unit/component tests while real browser behavior is verified in QA.
if (
  typeof HTMLDialogElement !== "undefined" &&
  typeof HTMLDialogElement.prototype.showModal !== "function"
) {
  const openerMap = new WeakMap<HTMLDialogElement, HTMLElement | null>();
  const escapeListeners = new WeakMap<
    HTMLDialogElement,
    (event: KeyboardEvent) => void
  >();

  HTMLDialogElement.prototype.showModal = function showModal() {
    if (this.hasAttribute("open")) return;
    openerMap.set(
      this,
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null,
    );
    this.setAttribute("open", "");

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !this.hasAttribute("open")) return;
      const cancelEvent = new Event("cancel", { cancelable: true });
      const allowed = this.dispatchEvent(cancelEvent);
      if (allowed) {
        event.preventDefault();
        this.close();
      }
    };
    escapeListeners.set(this, onKeyDown);
    document.addEventListener("keydown", onKeyDown);
  };

  HTMLDialogElement.prototype.close = function close(returnValue?: string) {
    if (!this.hasAttribute("open")) return;
    if (returnValue !== undefined) {
      this.returnValue = returnValue;
    } else if (typeof this.returnValue !== "string") {
      this.returnValue = "";
    }

    const onKeyDown = escapeListeners.get(this);
    if (onKeyDown) {
      document.removeEventListener("keydown", onKeyDown);
      escapeListeners.delete(this);
    }

    this.removeAttribute("open");
    const opener = openerMap.get(this);
    openerMap.delete(this);
    if (opener && opener.isConnected) {
      opener.focus();
    }

    this.dispatchEvent(new Event("close"));
  };
}

afterEach(() => {
  cleanup();
});
