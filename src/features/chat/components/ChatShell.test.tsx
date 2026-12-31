import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CarRepository } from "@/data/repositories/carRepository";
import { LocalStorageChatHistoryRepository } from "@/data/repositories/chatHistory";
import { carSchema, type Car } from "@/lib/schemas/car.schema";
import {
  CHAT_ABORTED_LABEL,
  DEV_STATUS_BADGE_LABEL,
  DEV_STATUS_DESKTOP_COPY,
} from "../constants";
import { buildMockReply } from "../lib/mockResponder";
import { ChatShell } from "./ChatShell";

const CLEAN_BODY = {
  hood: "original",
  roof: "original",
  trunk: "original",
  fl: "original",
  fr: "original",
  rl: "original",
  rr: "original",
  pillars: "original",
} as const;

const PAINTED_DOOR_BODY = {
  ...CLEAN_BODY,
  fl: "painted",
} as const;

const TEST_CARS: readonly Car[] = [
  carSchema.parse({
    id: "test-tara-tehran",
    source: "divar",
    brand: "ایران‌خودرو",
    model: "تارا",
    trim: "V4 اتومات",
    year: 1403,
    mileageKm: 16_000,
    priceToman: 3_850_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: CLEAN_BODY,
    postedAt: "2026-12-18T10:00:00.000Z",
  }),
  carSchema.parse({
    id: "test-shahin-karaj",
    source: "bama",
    brand: "سایپا",
    model: "شاهین",
    trim: "اتومات CVT",
    year: 1403,
    mileageKm: 21_000,
    priceToman: 2_950_000_000,
    city: "کرج",
    gearbox: "automatic",
    bodyPaint: CLEAN_BODY,
    postedAt: "2026-12-17T10:00:00.000Z",
  }),
  carSchema.parse({
    id: "test-x22-painted",
    source: "khodro45",
    brand: "ام‌وی‌ام",
    model: "X22 پرو",
    year: 1402,
    mileageKm: 32_000,
    priceToman: 3_400_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: PAINTED_DOOR_BODY,
    postedAt: "2026-12-16T10:00:00.000Z",
  }),
];

const TEST_REFERENCE_DATE = new Date("2026-12-20T12:00:00.000Z");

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

function createTestCarRepo() {
  const list = vi.fn<() => Promise<readonly Car[]>>(() =>
    Promise.resolve(TEST_CARS),
  );
  const carRepository: CarRepository = {
    list,
    getById: vi.fn((id) =>
      Promise.resolve(TEST_CARS.find((car) => car.id === id) ?? null),
    ),
  };
  return { carRepository, list };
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
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders centered empty landing state and sends the search tile into a persisted search turn", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();
    const { carRepository } = createTestCarRepo();

    render(
      <ChatShell
        shellOptions={{
          repository: repo,
          carRepository,
          referenceDate: TEST_REFERENCE_DATE,
          streamDelayMs: 0,
        }}
      />,
    );

    const topHeader = screen.getByRole("banner");
    expect(
      within(topHeader).getByText(DEV_STATUS_BADGE_LABEL),
    ).toBeInTheDocument();
    expect(
      within(topHeader).getByText(DEV_STATUS_DESKTOP_COPY),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "سلام! دنبال چه ماشینی هستی؟" }),
    ).toBeInTheDocument();
    expect(screen.getByText("هنوز گفتگویی ذخیره نشده")).toBeInTheDocument();

    const suggestions = screen.getByRole("group", {
      name: "پیشنهادهای شروع گفتگو",
    });
    await user.click(
      within(suggestions).getByRole("button", {
        name: /اتومات بی‌رنگ زیر ۴ میلیارد تو تهران/,
      }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "سلام! دنبال چه ماشینی هستی؟" }),
      ).not.toBeInTheDocument();
    });

    const thread = screen.getByLabelText("متن گفتگو");
    expect(
      await within(thread).findByRole("article", { name: "تارا V۴ اتومات" }),
    ).toBeInTheDocument();
    expect(within(thread).getByText(/بررسی کردم/)).toBeInTheDocument();
    expect(screen.getByTestId("chat-live-region")).toHaveTextContent(
      /بررسی کردم/,
    );
    expect(repo.list()).toHaveLength(1);
    expect(
      within(getDesktopSidebar()).getByRole("button", {
        name: "اتومات بی‌رنگ زیر ۴ میلیارد تو تهران",
      }),
    ).toBeInTheDocument();
  });

  it("removes and restores chips client-side with zero extra responder, repository, or fetch calls (E4)", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const repo = createMemoryRepo();
    const { carRepository, list } = createTestCarRepo();
    const responder = vi.fn(async (prompt: string) => buildMockReply(prompt));

    render(
      <ChatShell
        shellOptions={{
          repository: repo,
          carRepository,
          referenceDate: TEST_REFERENCE_DATE,
          streamDelayMs: 0,
          responder,
        }}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: /اتومات بی‌رنگ زیر ۴ میلیارد تو تهران/,
      }),
    );

    const searchRegion = await screen.findByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    expect(
      await within(searchRegion).findByRole("article", {
        name: "تارا V۴ اتومات",
      }),
    ).toBeInTheDocument();
    expect(within(searchRegion).getByText("۱ نتیجه")).toBeInTheDocument();

    // Removing the city chip widens results to include Karaj Shahin client-side.
    await user.click(
      within(searchRegion).getByRole("button", { name: "حذف فیلتر تهران" }),
    );
    expect(
      await within(searchRegion).findByRole("article", {
        name: "شاهین اتومات CVT",
      }),
    ).toBeInTheDocument();
    expect(within(searchRegion).getByText("۲ نتیجه")).toBeInTheDocument();

    // Restoring originalFilters brings the count back to 1 with zero network calls.
    await user.click(
      within(searchRegion).getByRole("button", { name: "بازگردانی فیلترها" }),
    );
    expect(
      within(searchRegion).queryByRole("article", { name: "شاهین اتومات CVT" }),
    ).not.toBeInTheDocument();
    expect(within(searchRegion).getByText("۱ نتیجه")).toBeInTheDocument();

    expect(responder).toHaveBeenCalledTimes(1);
    expect(list).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("persists chip edits and originalFilters across reload and renders static road tracker on reopen (0011, 0017)", async () => {
    const user = userEvent.setup();
    const repo = createMemoryRepo();
    const { carRepository } = createTestCarRepo();

    const { unmount } = render(
      <ChatShell
        shellOptions={{
          repository: repo,
          carRepository,
          referenceDate: TEST_REFERENCE_DATE,
          streamDelayMs: 0,
        }}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: /اتومات بی‌رنگ زیر ۴ میلیارد تو تهران/,
      }),
    );

    const searchRegion = await screen.findByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    await within(searchRegion).findByRole("article", {
      name: "تارا V۴ اتومات",
    });

    // Remove the clean-body chip so painted X22 Pro enters the result set.
    await user.click(
      within(searchRegion).getByRole("button", { name: "حذف فیلتر بی‌رنگ" }),
    );
    expect(
      await within(searchRegion).findByRole("article", { name: "X۲۲ پرو" }),
    ).toBeInTheDocument();

    const savedMessage = repo.list()[0]?.messages[1];
    expect(savedMessage?.filters?.bodyCondition).toBeUndefined();
    expect(savedMessage?.originalFilters?.bodyCondition).toBe("clean");

    unmount();

    // Remount (simulating full browser reload) and reopen the saved chat.
    render(
      <ChatShell
        shellOptions={{
          repository: repo,
          carRepository,
          referenceDate: TEST_REFERENCE_DATE,
          streamDelayMs: 0,
        }}
      />,
    );

    await user.click(
      within(getDesktopSidebar()).getByRole("button", {
        name: "اتومات بی‌رنگ زیر ۴ میلیارد تو تهران",
      }),
    );

    const restoredRegion = await screen.findByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    expect(
      await within(restoredRegion).findByRole("article", { name: "X۲۲ پرو" }),
    ).toBeInTheDocument();
    // Restored history skips RoadTracker drive timers (`animateRoad={false}`).
    expect(within(restoredRegion).getByText("جستجو کامل شد")).toBeInTheDocument();

    const restoreButton = within(restoredRegion).getByRole("button", {
      name: "بازگردانی فیلترها",
    });
    await user.click(restoreButton);

    expect(
      within(restoredRegion).queryByRole("article", { name: "X۲۲ پرو" }),
    ).not.toBeInTheDocument();
    expect(repo.list()[0]?.messages[1]?.filters?.bodyCondition).toBe("clean");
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
    expect(screen.getByTestId("chat-live-region")).toHaveTextContent("");

    deferred.resolve({ intent: "qa", reply: "پژو ۲۰۷ برای شهر گزینه خوبیه." });

    await waitFor(() => {
      expect(
        within(screen.getByLabelText("متن گفتگو")).getByText(
          "پژو ۲۰۷ برای شهر گزینه خوبیه.",
        ),
      ).toBeInTheDocument();
    });

    expect(container.querySelector('[data-busy="false"]')).toBeInTheDocument();
    expect(screen.getByTestId("chat-live-region")).toHaveTextContent(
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

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "حذف این گفتگو؟" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "تاریخچه گفتگوها" }),
    ).toBeInTheDocument();
    expect(repo.list()).toHaveLength(1);
    expect(mobileDeleteButton).toHaveFocus();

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

    const dialogButtons = within(dialog).getAllByRole("button");
    const lastButton = dialogButtons[dialogButtons.length - 1];
    lastButton.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(dialogButtons[0]).toHaveFocus();

    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(lastButton).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "تاریخچه گفتگوها" }),
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
  });
});
