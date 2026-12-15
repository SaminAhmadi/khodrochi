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
    prompt: "اتومات بی‌رنگ زیر ۱ میلیارد تو تهران",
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
  "یه ماشین اتومات بی‌رنگ زیر ۱ میلیارد…",
  "آگهی‌های تارا رو مقایسه کن…",
  "با ۸۰۰ میلیون چی بخرم؟",
  "این آگهی گرون نیست؟",
] as const;

export const STATIC_PLACEHOLDER = TYPEWRITER_PLACEHOLDERS[0];

export const CHAT_ERROR_COPY =
  "ارتباط با دستیار برقرار نشد. بدون از دست رفتن پیامت دوباره تلاش کن.";

export const CHAT_ABORTED_LABEL = "پاسخ ناتمام ماند";

export const PLATFORM_SOURCES = [
  { id: "divar", label: "دیوار", dotClass: "bg-divar" },
  { id: "bama", label: "باما", dotClass: "bg-bama" },
  { id: "sheypoor", label: "شیپور", dotClass: "bg-sheypoor" },
  { id: "khodro45", label: "خودرو ۴۵", dotClass: "bg-khodro45" },
] as const;

export type MockReply = {
  intent: IntentKind;
  reply: string;
};

/**
 * Deterministic M1 mock responder so the chat shell streams realistic Persian
 * replies for all four PRD intents before M2 search data & M3 OpenRouter land.
 */
export function buildMockReply(prompt: string): MockReply {
  if (/قورمه|غذا|آشپزی|هوا|recipe|weather/i.test(prompt)) {
    return {
      intent: "off_topic",
      reply:
        "این مسیر به ماشین نمی‌رسه! من فقط برای پیدا کردن، مقایسه و بررسی خودرو در دیوار، باما، شیپور و خودرو ۴۵ ساخته شدم. بگو چه بودجه یا مدلی مد نظرته تا برات بگردم.",
    };
  }

  if (/مقایسه|compare/i.test(prompt)) {
    return {
      intent: "compare",
      reply:
        "در نسخه کامل، آگهی‌های این مدل رو در دیوار، باما، شیپور و خودرو ۴۵ کنار هم می‌چینم، میانگین قیمت بازار رو حساب می‌کنم و امتیاز ارزش خرید هر گزینه رو نشون می‌دم.",
    };
  }

  if (/بهتره|کدوم|چی بخرم|[?؟]/.test(prompt)) {
    return {
      intent: "qa",
      reply:
        "برای ترافیک شهری، پژو ۲۰۷ اتومات به‌خاطر گیربکس اتومات و کابین کم‌صداتر انتخاب راحت‌تریه. کوییک اقتصادی‌تره و هزینه نگهداری پایین‌تری داره، اما گیربکس دنده‌ایش توی ترافیک سنگین خسته‌کننده‌ست.",
    };
  }

  return {
    intent: "search",
    reply:
      "پیامت رو گرفتم و شرط‌هاش مشخصه. در مرحله بعدی (فاز جستجو)، آگهی‌های دیوار، باما، شیپور و خودرو ۴۵ رو با فیلترهای قابل حذف و کارت‌های امتیاز ارزش خرید همین‌جا برات نمایش می‌دم.",
  };
}
