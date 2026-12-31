import type { SearchFilters } from "@/lib/schemas/car.schema";
import type { IntentKind } from "@/lib/schemas/chat.schema";

export type SuggestionTileConfig = {
  id: string;
  icon: "search" | "scale" | "chat" | "compass";
  category: string;
  prompt: string;
};

export const LANDING_SUGGESTIONS: readonly SuggestionTileConfig[] = [
  {
    id: "search-auto",
    icon: "search",
    category: "پیدا کردن ماشین",
    prompt: "اتومات بی‌رنگ زیر ۴ میلیارد تو تهران",
  },
  {
    id: "compare-tara",
    icon: "scale",
    category: "مقایسه بین پلتفرم‌ها",
    prompt: "آگهی‌های تارا اتومات رو مقایسه کن",
  },
  {
    id: "qa-traffic",
    icon: "chat",
    category: "سؤال درباره ماشین",
    prompt: "۲۰۷ بهتره یا کوییک برای ترافیک؟",
  },
  {
    id: "off-topic-demo",
    icon: "compass",
    category: "خارج از موضوع",
    prompt: "طرز تهیه قورمه‌سبزی",
  },
] as const;

export const TYPEWRITER_PLACEHOLDERS: readonly string[] = [
  "یه ماشین اتومات بی‌رنگ زیر ۴ میلیارد…",
  "آگهی‌های تارا رو مقایسه کن…",
  "با ۲ میلیارد چی بخرم؟",
  "این آگهی گرون نیست؟",
] as const;

export const STATIC_PLACEHOLDER = TYPEWRITER_PLACEHOLDERS[0];

export const CHAT_ERROR_COPY =
  "ارتباط با دستیار برقرار نشد. بدون از دست رفتن پیامت دوباره تلاش کن.";

export const CHAT_ABORTED_LABEL = "پاسخ ناتمام ماند";

export const DEV_STATUS_BADGE_LABEL = "در حال توسعه";
export const DEV_STATUS_MOBILE_COPY = "نسخه آزمایشی با داده‌های نمونه";
export const DEV_STATUS_DESKTOP_COPY =
  "این پروژه هنوز در حال ساخت است و فعلاً با داده‌های نمونه کار می‌کند.";

export type MockReply = {
  intent: IntentKind;
  reply: string;
  filters?: SearchFilters;
};
