import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatComposer } from "./ChatComposer";

describe("ChatComposer", () => {
  it("submits trimmed Persian text, enforces 500-char limit, and clears the textarea", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();

    render(
      <ChatComposer busy={false} animatePlaceholder={false} onSend={onSend} />,
    );

    const input = screen.getByLabelText("پیام به خودروچی");
    const submit = screen.getByRole("button", { name: "ارسال پیام" });

    expect(input.tagName).toBe("TEXTAREA");
    expect(input).toHaveAttribute("maxLength", "500");
    expect(submit).toBeDisabled();

    await user.type(input, "   پژو ۲۰۷ اتومات   ");
    expect(submit).toBeEnabled();

    await user.click(submit);
    expect(onSend).toHaveBeenCalledWith("پژو ۲۰۷ اتومات");
    expect(input).toHaveValue("");
  });

  it("submits on Enter and inserts a newline without submitting on Shift+Enter", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();

    render(
      <ChatComposer busy={false} animatePlaceholder={false} onSend={onSend} />,
    );

    const input = screen.getByLabelText("پیام به خودروچی");
    await user.type(input, "خط اول{Shift>}{Enter}{/Shift}خط دوم");

    expect(onSend).not.toHaveBeenCalled();
    expect(input).toHaveValue("خط اول\nخط دوم");

    await user.keyboard("{Enter}");

    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledWith("خط اول\nخط دوم");
    expect(input).toHaveValue("");
  });

  it("clamps auto-growing height at 160px and enables vertical scrolling only on overflow", async () => {
    const user = userEvent.setup();

    render(
      <ChatComposer busy={false} animatePlaceholder={false} onSend={vi.fn()} />,
    );

    const textarea = screen.getByLabelText("پیام به خودروچی");
    Object.defineProperty(textarea, "scrollHeight", {
      configurable: true,
      get: () => 220,
    });

    await user.type(textarea, "پیام چندخطی بلند");

    expect(textarea.style.height).toBe("160px");
    expect(textarea.style.overflowY).toBe("auto");
  });

  it("disables input and send button and activates busy ring while busy", () => {
    const { container } = render(
      <ChatComposer busy animatePlaceholder={false} onSend={vi.fn()} />,
    );

    expect(screen.getByLabelText("پیام به خودروچی")).toBeDisabled();
    expect(screen.getByRole("button", { name: "ارسال پیام" })).toBeDisabled();
    expect(container.querySelector('[data-busy="true"]')).toBeInTheDocument();
  });

  it("restores focus to the input when busy transitions from true to false (S7)", () => {
    const onSend = vi.fn();
    const { rerender } = render(
      <ChatComposer busy animatePlaceholder={false} onSend={onSend} />,
    );

    expect(document.activeElement).toBe(document.body);

    rerender(
      <ChatComposer busy={false} animatePlaceholder={false} onSend={onSend} />,
    );

    expect(screen.getByLabelText("پیام به خودروچی")).toHaveFocus();
  });

  it("does not steal focus on busy completion if the user focused another control", () => {
    const onSend = vi.fn();
    const { rerender } = render(
      <div>
        <button type="button">دکمه دیگر</button>
        <ChatComposer busy animatePlaceholder={false} onSend={onSend} />
      </div>,
    );

    const otherButton = screen.getByRole("button", { name: "دکمه دیگر" });
    otherButton.focus();
    expect(otherButton).toHaveFocus();

    rerender(
      <div>
        <button type="button">دکمه دیگر</button>
        <ChatComposer busy={false} animatePlaceholder={false} onSend={onSend} />
      </div>,
    );

    expect(otherButton).toHaveFocus();
  });
});
