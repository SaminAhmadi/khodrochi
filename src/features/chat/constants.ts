import { describeFilterChips } from "@/lib/filters/describeFilters";
import { extractFilters } from "@/lib/filters/extractFilters";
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

export type MockReply = {
  intent: IntentKind;
  reply: string;
  filters?: SearchFilters;
};

const OFF_TOPIC_CUE_RE =
  /قورمه|غذا|آشپزی|هوا|فوتبال|شعر|جوک|recipe|weather/i;
const COMPARE_CUE_RE = /مقایسه|compare/i;
const QA_CUE_RE =
  /بهتره|کدوم|چطوره|تفاوت|فرقش|فرق\s|استهلاک|نگهداری|مصرف\s+سوخت|ارزش\s+خرید/;

function hasExtractedCriteria(filters: SearchFilters): boolean {
  return Object.values(filters).some((value) => value !== undefined);
}

function buildSearchSummary(filters: SearchFilters): string {
  const chipLabels = describeFilterChips(filters).map((chip) => chip.label);
  if (chipLabels.length === 0) {
    return "آگهی‌های دیوار، باما، شیپور و خودرو ۴۵ رو یکجا برات فهرست کردم. برای دقیق‌تر شدن نتایج، مدل، بودجه یا شهرت رو بگو.";
  }

  return `آگهی‌های دیوار، باما، شیپور و خودرو ۴۵ رو با شرط‌های ${chipLabels.join("، ")} بررسی کردم. هر فیلتر رو برداری، فهرست همین‌جا به‌روز می‌شه.`;
}

/**
 * Deterministic M2 mock responder pairing streamed Persian prose with
 * rule-based `extractFilters` output until M3 OpenRouter structured routing lands.
 */
export function buildMockReply(prompt: string): MockReply {
  if (OFF_TOPIC_CUE_RE.test(prompt)) {
    return {
      intent: "off_topic",
      reply:
        "این مسیر به ماشین نمی‌رسه! من فقط برای پیدا کردن، مقایسه و بررسی خودرو در دیوار، باما، شیپور و خودرو ۴۵ ساخته شدم. بگو چه بودجه یا مدلی مد نظرته تا برات بگردم.",
    };
  }

  if (COMPARE_CUE_RE.test(prompt)) {
    return {
      intent: "compare",
      reply:
        "در نسخه کامل، آگهی‌های این مدل رو در دیوار، باما، شیپور و خودرو ۴۵ کنار هم می‌چینم، میانگین قیمت بازار رو حساب می‌کنم و امتیاز ارزش خرید هر گزینه رو نشون می‌دم.",
    };
  }

  if (QA_CUE_RE.test(prompt)) {
    return {
      intent: "qa",
      reply:
        "برای ترافیک شهری، پژو ۲۰۷ اتومات به‌خاطر گیربکس اتومات و کابین کم‌صداتر انتخاب راحت‌تریه. کوییک اقتصادی‌تره و هزینه نگهداری پایین‌تری داره، اما گیربکس دنده‌ایش توی ترافیک سنگین خسته‌کننده‌ست.",
    };
  }

  const filters = extractFilters(prompt);
  if (!hasExtractedCriteria(filters) && /[?؟]/.test(prompt)) {
    return {
      intent: "qa",
      reply:
        "برای بررسی دقیق‌تر، مدل خودرو، سال ساخت و بودجه مد نظرت رو بگو تا گزینه‌های مشابه بازار رو در دیوار، باما، شیپور و خودرو ۴۵ برات پیدا کنم.",
    };
  }

  return {
    intent: "search",
    reply: buildSearchSummary(filters),
    filters,
  };
}
