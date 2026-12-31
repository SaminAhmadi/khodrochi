import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { CarRepository } from "@/data/repositories/carRepository";
import { carSchema, searchFiltersSchema, type Car } from "@/lib/schemas/car.schema";
import type { ChatMessage } from "@/lib/schemas/chat.schema";
import { CHAT_ABORTED_LABEL } from "../constants";
import { MessageBubble } from "./MessageBubble";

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

const SAMPLE_CARS: readonly Car[] = [
  carSchema.parse({
    id: "car-tara-1",
    source: "divar",
    brand: "ایران‌خودرو",
    model: "تارا",
    trim: "V4 اتومات",
    year: 1403,
    mileageKm: 18_000,
    priceToman: 3_900_000_000,
    city: "تهران",
    gearbox: "automatic",
    bodyPaint: CLEAN_BODY,
    postedAt: "2026-12-18T10:00:00.000Z",
  }),
];

const TEST_REPO: CarRepository = {
  list: () => Promise.resolve(SAMPLE_CARS),
  getById: () => Promise.resolve(null),
};

const REFERENCE_DATE = new Date("2026-12-20T12:00:00.000Z");

describe("MessageBubble", () => {
  it("renders SearchResultBlock with summary prose when search filters are present", async () => {
    const filters = searchFiltersSchema.parse({
      city: "تهران",
      gearbox: "automatic",
    });
    const message: ChatMessage = {
      id: "ai-search-1",
      role: "assistant",
      content: "آگهی‌ها با شرط‌هات بررسی شدند.",
      createdAt: "2026-12-20T10:00:00.000Z",
      status: "complete",
      intent: "search",
      filters,
      originalFilters: filters,
    };

    render(
      <MessageBubble
        message={message}
        carRepository={TEST_REPO}
        referenceDate={REFERENCE_DATE}
      />,
    );

    expect(
      await screen.findByRole("region", { name: "نتایج جستجوی خودرو" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("آگهی‌ها با شرط‌هات بررسی شدند."),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("article", { name: "تارا V۴ اتومات" }),
    ).toBeInTheDocument();
  });

  it("falls back to plain prose for legacy M1 search messages without saved filters", () => {
    const legacyMessage: ChatMessage = {
      id: "ai-legacy-1",
      role: "assistant",
      content: "پیام قدیمی بدون فیلتر",
      createdAt: "2026-12-15T10:00:00.000Z",
      status: "complete",
      intent: "search",
    };

    render(<MessageBubble message={legacyMessage} />);

    expect(screen.getByText("پیام قدیمی بدون فیلتر")).toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "نتایج جستجوی خودرو" }),
    ).not.toBeInTheDocument();
  });

  it("displays the aborted label inside SearchResultBlock summary on mid-stream error", async () => {
    const filters = searchFiltersSchema.parse({ city: "تهران" });
    const abortedMessage: ChatMessage = {
      id: "ai-aborted-1",
      role: "assistant",
      content: "آگهی‌های دیوار…",
      createdAt: "2026-12-20T10:00:00.000Z",
      status: "error",
      intent: "search",
      filters,
      originalFilters: filters,
    };

    render(
      <MessageBubble
        message={abortedMessage}
        carRepository={TEST_REPO}
        referenceDate={REFERENCE_DATE}
      />,
    );

    expect(await screen.findByText(CHAT_ABORTED_LABEL)).toBeInTheDocument();
    expect(
      await screen.findByRole("article", { name: "تارا V۴ اتومات" }),
    ).toBeInTheDocument();
  });
});
