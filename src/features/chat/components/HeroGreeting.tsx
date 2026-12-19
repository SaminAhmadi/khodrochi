import { Compass, MessageSquare, Scale, Search } from "lucide-react";
import { SuggestionTile } from "@/components/ui/molecules/SuggestionTile";
import { PLATFORM_SOURCES } from "@/lib/sources";
import {
  LANDING_SUGGESTIONS,
  type SuggestionTileConfig,
} from "../constants";

function renderSuggestionIcon(kind: SuggestionTileConfig["icon"]) {
  switch (kind) {
    case "search":
      return <Search className="h-4 w-4" />;
    case "scale":
      return <Scale className="h-4 w-4" />;
    case "chat":
      return <MessageSquare className="h-4 w-4" />;
    case "compass":
      return <Compass className="h-4 w-4" />;
  }
}

export function HeroGreeting() {
  return (
    <section className="mx-auto mb-6 max-w-xl text-center">
      <h1 className="text-2xl font-black leading-snug tracking-tight text-ink sm:text-3xl">
        سلام! دنبال چه ماشینی هستی؟
      </h1>
      <p className="mt-2.5 text-sm leading-7 text-muted sm:text-[15px]">
        آگهی‌های دیوار، باما، شیپور و خودرو ۴۵ رو یکجا می‌گردم، قیمتشون رو با
        میانگین بازار می‌سنجم و بهترین گزینه‌ها رو بهت نشون می‌دم.
      </p>
      <ul
        aria-label="پلتفرم‌های پوشش‌داده‌شده"
        className="mt-4 inline-flex max-w-full flex-wrap list-none items-center justify-center gap-x-4 gap-y-1.5 rounded-full border border-line bg-card px-4 py-1.5 text-xs font-semibold text-muted"
      >
        {PLATFORM_SOURCES.map((source) => (
          <li key={source.id} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${source.dotClass}`}
            />
            {source.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

export type SuggestionGridProps = {
  disabled?: boolean;
  onSelect: (prompt: string) => void;
};

export function SuggestionGrid({
  disabled = false,
  onSelect,
}: SuggestionGridProps) {
  return (
    <div
      role="group"
      aria-label="پیشنهادهای شروع گفتگو"
      className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
    >
      {LANDING_SUGGESTIONS.map((item) => (
        <SuggestionTile
          key={item.id}
          category={item.category}
          prompt={item.prompt}
          icon={renderSuggestionIcon(item.icon)}
          disabled={disabled}
          onSelect={() => onSelect(item.prompt)}
        />
      ))}
    </div>
  );
}
