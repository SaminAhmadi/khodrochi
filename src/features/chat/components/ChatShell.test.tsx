import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LocalStorageChatHistoryRepository } from "@/data/repositories/chatHistory";
import { CHAT_ABORTED_LABEL } from "../constants";
import { ChatShell } from "./ChatShell";

function createMemoryRepo() {
  const store = new Map<string, string>();
  return new LocalStorageChatHistoryRepository({
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  });
}

function getDesktopSidebar() {
  return screen.getByLabelText("نوار گفتگوها");
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

describe("ChatShell", () => {
  it("renders centered empty landing state and sends a suggestion tile into a persisted chat", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();

    render(
      <ChatShell shellOptions={{ repository: repo, streamDelayMs: 0 }} />,
    );

    expect(
      screen.getByRole("heading", { name: "سلام! دنبال چه ماشینی هستی؟" }),
    ).toBeInTheDocument();
    expect(screen.getByText("هنوز گفتگویی ذخیره نشده")).toBeInTheDocument();

    const suggestions = screen.getByRole("group", {
      name: "پیشنهادهای شروع گفتگو",
    });
    await user.click(
      within(suggestions).getByRole("button", {
        name: /اتومات بی‌رنگ زیر ۱ میلیارد تو تهران/,
      }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "سلام! دنبال چه ماشینی هستی؟" }),
      ).not.toBeInTheDocument();
    });

    const thread = screen.getByLabelText("متن گفتگو");
    await waitFor(() => {
      expect(
        within(thread).getByText(/پیامت رو گرفتم و شرط‌هاش مشخصه/),
      ).toBeInTheDocument();
    });

    expect(screen.getByRole("status")).toHaveTextContent(
      /پیامت رو گرفتم و شرط‌هاش مشخصه/,
    );
    expect(repo.list()).toHaveLength(1);
    expect(
      within(getDesktopSidebar()).getByRole("button", {
        name: "اتومات بی‌رنگ زیر ۱ میلیارد تو تهران",
      }),
    ).toBeInTheDocument();
  });

  it("resets to empty landing on New Chat and allows reopening a saved session", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();

    render(
      <ChatShell shellOptions={{ repository: repo, streamDelayMs: 0 }} />,
    );

    await user.click(
      screen.getByRole("button", { name: /طرز تهیه قورمه‌سبزی/ }),
    );

    const thread = await screen.findByLabelText("متن گفتگو");
    await waitFor(() => {
      expect(
        within(thread).getByText(/این مسیر به ماشین نمی‌رسه/),
      ).toBeInTheDocument();
    });

    await user.click(
      within(getDesktopSidebar()).getByRole("button", { name: /گفتگوی جدید/ }),
    );

    expect(
      screen.getByRole("heading", { name: "سلام! دنبال چه ماشینی هستی؟" }),
    ).toBeInTheDocument();

    await user.click(
      within(getDesktopSidebar()).getByRole("button", {
        name: "طرز تهیه قورمه‌سبزی",
      }),
    );

    expect(
      within(screen.getByLabelText("متن گفتگو")).getByText(
        /این مسیر به ماشین نمی‌رسه/,
      ),
    ).toBeInTheDocument();
  });

  it("shows an inline error card outside aria-live and retries without duplicating the user bubble", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();
    const responder = vi
      .fn()
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce({
        intent: "qa" as const,
        reply: "پاسخ بازیابی‌شده آماده است.",
      });

    render(
      <ChatShell
        shellOptions={{ repository: repo, streamDelayMs: 0, responder }}
      />,
    );

    const input = screen.getByLabelText("پیام به خودروچی");
    await user.type(input, "تارا بهتره یا دنا؟");
    await user.click(screen.getByRole("button", { name: "ارسال پیام" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("پاسخی دریافت نشد");
    const thread = screen.getByLabelText("متن گفتگو");
    expect(thread).not.toHaveAttribute("aria-live");

    await user.click(screen.getByRole("button", { name: "تلاش دوباره" }));

    await waitFor(() => {
      expect(
        within(thread).getByText("پاسخ بازیابی‌شده آماده است."),
      ).toBeInTheDocument();
    });

    expect(responder).toHaveBeenCalledTimes(2);
    expect(thread.textContent?.match(/تارا بهتره یا دنا؟/g)).toHaveLength(1);
  });

  it("shows busy ring, disables sending while pending, announces once completed, and restores focus (FR-3, S4, S7)", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();
    const deferred = createDeferred<{ intent: "qa"; reply: string }>();
    const responder = vi.fn(() => deferred.promise);

    const { container } = render(
      <ChatShell
        shellOptions={{ repository: repo, streamDelayMs: 0, responder }}
      />,
    );

    const input = screen.getByLabelText("پیام به خودروچی");
    await user.type(input, "پژو ۲۰۷ چطوره؟");
    await user.click(screen.getByRole("button", { name: "ارسال پیام" }));

    expect(container.querySelector('[data-busy="true"]')).toBeInTheDocument();
    expect(input).toBeDisabled();
    expect(screen.getByRole("button", { name: "ارسال پیام" })).toBeDisabled();
    expect(screen.getByLabelText("متن گفتگو")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent("");

    deferred.resolve({ intent: "qa", reply: "پژو ۲۰۷ برای شهر گزینه خوبیه." });

    await waitFor(() => {
      expect(
        within(screen.getByLabelText("متن گفتگو")).getByText(
          "پژو ۲۰۷ برای شهر گزینه خوبیه.",
        ),
      ).toBeInTheDocument();
    });

    expect(container.querySelector('[data-busy="false"]')).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "پژو ۲۰۷ برای شهر گزینه خوبیه.",
    );
    await waitFor(() => {
      expect(input).toHaveFocus();
    });
  });

  it("preserves the user message when switching chats mid-stream (B1 regression)", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();
    repo.save({
      id: "chat-existing",
      title: "گفتگوی قبلی",
      createdAt: "2026-12-15T10:00:00.000Z",
      updatedAt: "2026-12-15T10:00:00.000Z",
      messages: [
        {
          id: "u-old",
          role: "user",
          content: "گفتگوی قبلی",
          createdAt: "2026-12-15T10:00:00.000Z",
          status: "complete",
        },
      ],
    });

    const deferred = createDeferred<{ intent: "search"; reply: string }>();
    const responder = vi.fn(() => deferred.promise);

    render(
      <ChatShell
        shellOptions={{ repository: repo, streamDelayMs: 0, responder }}
      />,
    );

    const input = screen.getByLabelText("پیام به خودروچی");
    await user.type(input, "سورن پلاس کم‌کارکرد زیر ۹۰۰ میلیون");
    await user.click(screen.getByRole("button", { name: "ارسال پیام" }));

    await user.click(
      within(getDesktopSidebar()).getByRole("button", { name: "گفتگوی قبلی" }),
    );

    const saved = repo
      .list()
      .find((session) =>
        session.title.includes("سورن پلاس کم‌کارکرد زیر ۹۰۰ میلیون"),
      );
    expect(saved).toBeDefined();
    expect(saved?.messages).toHaveLength(1);
    expect(saved?.messages[0]?.content).toBe(
      "سورن پلاس کم‌کارکرد زیر ۹۰۰ میلیون",
    );

    deferred.resolve({ intent: "search", reply: "پاسخ دیرهنگام" });
    await waitFor(() => {
      expect(screen.queryByText("پاسخ دیرهنگام")).not.toBeInTheDocument();
    });
  });

  it("saves partial streamed replies with error status when aborted mid-stream (B1, N9)", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();
    const responder = vi.fn().mockResolvedValue({
      intent: "qa" as const,
      reply: "کلمه۱ کلمه۲ کلمه۳ کلمه۴ کلمه۵",
    });

    render(
      <ChatShell
        shellOptions={{ repository: repo, streamDelayMs: 60, responder }}
      />,
    );

    const input = screen.getByLabelText("پیام به خودروچی");
    await user.type(input, "سؤال نیمه‌تمام");
    await user.click(screen.getByRole("button", { name: "ارسال پیام" }));

    const thread = await screen.findByLabelText("متن گفتگو");
    await waitFor(() => {
      expect(within(thread).getByText(/کلمه۱/)).toBeInTheDocument();
    });

    // Abort mid-stream by starting a new chat.
    await user.click(
      within(getDesktopSidebar()).getByRole("button", { name: /گفتگوی جدید/ }),
    );

    const saved = repo.list().find((s) => s.title === "سؤال نیمه‌تمام");
    expect(saved?.messages[1]?.status).toBe("error");

    await user.click(
      within(getDesktopSidebar()).getByRole("button", { name: "سؤال نیمه‌تمام" }),
    );
    expect(
      within(screen.getByLabelText("متن گفتگو")).getByText(CHAT_ABORTED_LABEL),
    ).toBeInTheDocument();
  });

  it("prevents same-tick double submits via busyRef (N3)", async () => {
    const repo = createMemoryRepo();
    const responder = vi.fn(
      () => new Promise<{ intent: "search"; reply: string }>(() => {}),
    );

    render(
      <ChatShell
        shellOptions={{ repository: repo, streamDelayMs: 0, responder }}
      />,
    );

    const suggestions = within(
      screen.getByRole("group", { name: "پیشنهادهای شروع گفتگو" }),
    ).getAllByRole("button");

    // Fire two synchronous clicks in the same tick before React flushes disabled state.
    fireEvent.click(suggestions[0]);
    fireEvent.click(suggestions[1]);

    expect(responder).toHaveBeenCalledTimes(1);
  });

  it("asks confirmation via DeleteAlert, deletes the active session on confirm, and moves focus to the composer (S8)", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();

    render(
      <ChatShell shellOptions={{ repository: repo, streamDelayMs: 0 }} />,
    );

    await user.click(
      screen.getByRole("button", { name: /طرز تهیه قورمه‌سبزی/ }),
    );
    await waitFor(() => {
      expect(repo.list()).toHaveLength(1);
    });

    const deleteButton = within(getDesktopSidebar()).getByRole("button", {
      name: "حذف گفتگوی طرز تهیه قورمه‌سبزی",
    });
    await user.click(deleteButton);

    const confirmDialog = screen.getByRole("dialog", { name: "حذف این گفتگو؟" });
    expect(confirmDialog).toHaveTextContent("«طرز تهیه قورمه‌سبزی»");
    expect(
      within(confirmDialog).getByRole("button", { name: "انصراف" }),
    ).toHaveFocus();
    expect(repo.list()).toHaveLength(1);

    await user.click(
      within(confirmDialog).getByRole("button", { name: "حذف گفتگو" }),
    );

    expect(
      screen.queryByRole("dialog", { name: "حذف این گفتگو؟" }),
    ).not.toBeInTheDocument();
    expect(repo.list()).toHaveLength(0);
    expect(
      screen.getByRole("heading", { name: "سلام! دنبال چه ماشینی هستی؟" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("پیام به خودروچی")).toHaveFocus();
  });

  it("keeps the chat intact and restores focus when cancelling DeleteAlert via Cancel or Escape", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();
    repo.save({
      id: "chat-keep",
      title: "تارا اتومات سفید",
      createdAt: "2026-12-15T10:00:00.000Z",
      updatedAt: "2026-12-15T10:00:00.000Z",
      messages: [
        {
          id: "m-keep",
          role: "user",
          content: "تارا اتومات سفید",
          createdAt: "2026-12-15T10:00:00.000Z",
          status: "complete",
        },
      ],
    });

    render(
      <ChatShell shellOptions={{ repository: repo, streamDelayMs: 0 }} />,
    );

    const deleteButton = within(getDesktopSidebar()).getByRole("button", {
      name: "حذف گفتگوی تارا اتومات سفید",
    });
    await user.click(deleteButton);

    const confirmDialog = screen.getByRole("dialog", { name: "حذف این گفتگو؟" });
    await user.click(
      within(confirmDialog).getByRole("button", { name: "انصراف" }),
    );

    expect(
      screen.queryByRole("dialog", { name: "حذف این گفتگو؟" }),
    ).not.toBeInTheDocument();
    expect(repo.list()).toHaveLength(1);
    expect(deleteButton).toHaveFocus();

    // Opening again and pressing Escape also keeps the chat safe.
    await user.click(deleteButton);
    expect(
      screen.getByRole("dialog", { name: "حذف این گفتگو؟" }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "حذف این گفتگو؟" }),
    ).not.toBeInTheDocument();
    expect(repo.list()).toHaveLength(1);
    expect(deleteButton).toHaveFocus();
  });

  it("pauses mobile drawer Escape handling while DeleteAlert is open above it", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();
    repo.save({
      id: "chat-mobile",
      title: "دنا پلاس توربو",
      createdAt: "2026-12-15T10:00:00.000Z",
      updatedAt: "2026-12-15T10:00:00.000Z",
      messages: [
        {
          id: "m-mobile",
          role: "user",
          content: "دنا پلاس توربو",
          createdAt: "2026-12-15T10:00:00.000Z",
          status: "complete",
        },
      ],
    });

    render(
      <ChatShell shellOptions={{ repository: repo, streamDelayMs: 0 }} />,
    );

    await user.click(
      screen.getByRole("button", { name: "باز کردن تاریخچه گفتگوها" }),
    );

    const mobileDrawer = screen.getByRole("dialog", {
      name: "تاریخچه گفتگوها",
    });
    const mobileDeleteButton = within(mobileDrawer).getByRole("button", {
      name: "حذف گفتگوی دنا پلاس توربو",
    });

    await user.click(mobileDeleteButton);
    expect(
      screen.getByRole("dialog", { name: "حذف این گفتگو؟" }),
    ).toBeInTheDocument();

    // First Escape closes only DeleteAlert; mobile drawer stays open with focus restored.
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "حذف این گفتگو؟" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "تاریخچه گفتگوها" }),
    ).toBeInTheDocument();
    expect(repo.list()).toHaveLength(1);
    expect(mobileDeleteButton).toHaveFocus();

    // Confirming deletion removes the session and focuses New Chat inside the drawer.
    await user.click(mobileDeleteButton);
    const confirmDialog = screen.getByRole("dialog", { name: "حذف این گفتگو؟" });
    await user.click(
      within(confirmDialog).getByRole("button", { name: "حذف گفتگو" }),
    );
    expect(repo.list()).toHaveLength(0);
    await waitFor(() => {
      expect(
        within(mobileDrawer).getByRole("button", { name: /گفتگوی جدید/ }),
      ).toHaveFocus();
    });
  });

  it("persists saved chat history across component remount (reload)", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();

    const { unmount } = render(
      <ChatShell shellOptions={{ repository: repo, streamDelayMs: 0 }} />,
    );

    await user.click(
      screen.getByRole("button", { name: /آگهی‌های تارا اتومات رو مقایسه کن/ }),
    );
    const thread = await screen.findByLabelText("متن گفتگو");
    await waitFor(() => {
      expect(
        within(thread).getByText(/میانگین قیمت بازار/),
      ).toBeInTheDocument();
    });

    unmount();

    render(
      <ChatShell shellOptions={{ repository: repo, streamDelayMs: 0 }} />,
    );

    const savedBtn = within(getDesktopSidebar()).getByRole("button", {
      name: "آگهی‌های تارا اتومات رو مقایسه کن",
    });
    await user.click(savedBtn);

    expect(
      within(screen.getByLabelText("متن گفتگو")).getByText(/میانگین قیمت بازار/),
    ).toBeInTheDocument();
  });

  it("manages focus trap, body scroll lock, and Escape restore for the mobile drawer (S6, N6)", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();

    render(
      <ChatShell shellOptions={{ repository: repo, streamDelayMs: 0 }} />,
    );

    const menuButton = screen.getByRole("button", {
      name: "باز کردن تاریخچه گفتگوها",
    });
    expect(menuButton).toHaveAttribute("aria-haspopup", "dialog");
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await user.click(menuButton);

    const dialog = screen.getByRole("dialog", { name: "تاریخچه گفتگوها" });
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(document.body.style.overflow).toBe("hidden");
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Tab wraps within the dialog focusables.
    const dialogButtons = within(dialog).getAllByRole("button");
    const lastButton = dialogButtons[dialogButtons.length - 1];
    lastButton.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(dialogButtons[0]).toHaveFocus();

    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(lastButton).toHaveFocus();

    // Escape closes the drawer, unlocks body scroll, and returns focus to hamburger.
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "تاریخچه گفتگوها" }),
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
  });
});
