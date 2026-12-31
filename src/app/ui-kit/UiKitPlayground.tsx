"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Box,
  Compass,
  MapPin,
  MessageSquare,
  Plus,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/atoms/Badge";
import { Button } from "@/components/ui/atoms/Button";
import { Card } from "@/components/ui/atoms/Card";
import { Chip } from "@/components/ui/atoms/Chip";
import { BusyRing } from "@/components/ui/molecules/BusyRing";
import { DeleteAlert } from "@/components/ui/molecules/DeleteAlert";
import { ModalSheet } from "@/components/ui/molecules/ModalSheet";
import { StateCard } from "@/components/ui/molecules/StateCard";
import { SuggestionTile } from "@/components/ui/molecules/SuggestionTile";
import { TelemetryBox } from "@/components/ui/molecules/TelemetryBox";

type FilterItem = {
  id: string;
  label: string;
  icon: "pin" | "gear" | "shield" | "wallet";
};

const INITIAL_FILTERS: FilterItem[] = [
  { id: "city", label: "تهران", icon: "pin" },
  { id: "gear", label: "اتومات", icon: "gear" },
  { id: "body", label: "بی‌رنگ", icon: "shield" },
  { id: "price", label: "تا ۱ میلیارد", icon: "wallet" },
];

function renderFilterIcon(kind: FilterItem["icon"]) {
  switch (kind) {
    case "pin":
      return <MapPin className="h-3.5 w-3.5" />;
    case "gear":
      return <Settings className="h-3.5 w-3.5" />;
    case "shield":
      return <ShieldCheck className="h-3.5 w-3.5" />;
    case "wallet":
      return <Wallet className="h-3.5 w-3.5" />;
  }
}

const SUGGESTION_ITEMS = [
  {
    category: "پیدا کردن ماشین",
    prompt: "اتومات بی‌رنگ زیر ۱ میلیارد تو تهران",
    icon: "search",
  },
  {
    category: "مقایسه بین پلتفرم‌ها",
    prompt: "آگهی‌های تارا اتومات رو مقایسه کن",
    icon: "scale",
  },
  {
    category: "سؤال درباره ماشین",
    prompt: "۲۰۷ بهتره یا کوییک برای ترافیک؟",
    icon: "chat",
  },
  {
    category: "خارج از موضوع",
    prompt: "طرز تهیه قورمه‌سبزی",
    icon: "compass",
  },
] as const;

function renderSuggestionIcon(kind: (typeof SUGGESTION_ITEMS)[number]["icon"]) {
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

export function UiKitPlayground() {
  const [busy, setBusy] = useState(false);
  const [sketchActive, setSketchActive] = useState(true);
  const [filters, setFilters] = useState<FilterItem[]>(INITIAL_FILTERS);
  const [selectedPrompt, setSelectedPrompt] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink">
            حالت‌های تعاملی دکمه‌ها و چیپ‌ها
          </h2>
          {filters.length < INITIAL_FILTERS.length && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFilters(INITIAL_FILTERS)}
            >
              بازگردانی فیلترها
            </Button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <Button variant="primary" leadingIcon={<Plus className="h-4 w-4" />}>
            گفتگوی جدید
          </Button>
          <Button variant="secondary">فیلترها</Button>
          <Button
            variant="accent"
            leadingIcon={<Box className="h-4 w-4" />}
            onClick={() => setModalOpen(true)}
          >
            باز کردن کارشناسی سه‌بعدی
          </Button>
          <Button
            variant="danger"
            leadingIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => setDeleteAlertOpen(true)}
          >
            هشدار حذف گفتگو
          </Button>
          <Button
            variant="sketch"
            size="sm"
            pressed={sketchActive}
            onClick={() => setSketchActive((prev) => !prev)}
          >
            نمای فنی شفاف
          </Button>
          <Button variant="primary" loading>
            در حال ارسال
          </Button>
          <Button variant="secondary" disabled>
            غیرفعال
          </Button>
          <Button
            variant="primary"
            size="icon"
            aria-label="ارسال پیام"
            onClick={() => setBusy((prev) => !prev)}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {filters.map((item) => (
            <Chip
              key={item.id}
              variant="removable"
              label={item.label}
              icon={renderFilterIcon(item.icon)}
              onRemove={() =>
                setFilters((prev) => prev.filter((f) => f.id !== item.id))
              }
            />
          ))}
          <Chip
            label="آگهی‌های هر دو رو نشون بده"
            onClick={() => setSelectedPrompt("آگهی‌های هر دو رو نشون بده")}
          />
        </div>

        <div className="mt-3">
          <Chip
            variant="caution"
            label="قیمت شیپور غیرعادی پایینه — قبل از بیعانه، کارشناسی رنگ و دیاگ بگیر"
          />
        </div>
      </Card>

      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink">
            حلقه انتظار ورودی و کاشی‌های پیشنهاد
          </h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setBusy((prev) => !prev)}
          >
            {busy ? "توقف حالت انتظار" : "نمایش حالت انتظار"}
          </Button>
        </div>

        <div className="mt-4">
          <BusyRing busy={busy} innerClassName="flex items-center gap-2 p-2">
            <input
              type="text"
              value={selectedPrompt}
              onChange={(event) => setSelectedPrompt(event.target.value)}
              placeholder="یه ماشین اتومات بی‌رنگ زیر ۱ میلیارد…"
              aria-label="پیام نمونه به خودروچی"
              className="flex-1 bg-transparent px-3 py-2.5 text-sm text-ink placeholder:text-muted outline-none"
            />
            <Button
              variant="primary"
              size="icon"
              disabled={busy}
              aria-label="ارسال نمونه"
              onClick={() => setBusy(true)}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </BusyRing>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {SUGGESTION_ITEMS.map((item) => (
            <SuggestionTile
              key={item.prompt}
              category={item.category}
              prompt={item.prompt}
              icon={renderSuggestionIcon(item.icon)}
              onSelect={() => setSelectedPrompt(item.prompt)}
            />
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <StateCard
          variant="empty"
          title="ماشینی با این ترکیب فیلتر پیدا نشد"
          description="شرط «بی‌رنگ» بیشترین آگهی‌ها رو حذف کرده. برای دیدن گزینه‌های بیشتر می‌تونی این فیلتر رو برداری."
          actionLabel="حذف فیلتر بی‌رنگ"
          onAction={() =>
            setFilters((prev) => prev.filter((f) => f.id !== "body"))
          }
        />
        <StateCard
          variant="error"
          title="پاسخی از سرویس هوشمند دریافت نشد"
          description="اتصال با مدل زبانی بیش از ۱۵ ثانیه طول کشید. بدون از دست رفتن پیامت می‌تونی دوباره تلاش کنی."
          actionLabel="تلاش دوباره"
          onAction={() => setBusy(false)}
        />
      </div>

      <ModalSheet
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="کارشناسی سه‌بعدی پژو ۲۰۷ اتومات"
        subtitle="مدل ۱۴۰۱ • کارکرد ۳۵ هزار کیلومتر • ۹۴۰ میلیون تومان"
        headerBadge={<Badge tone="divar">دیوار</Badge>}
        closeLabel="بستن کارشناسی سه‌بعدی"
      >
        <Card surface="sketch" padding="lg" className="text-center">
          <p className="text-sm font-bold text-sketch-ink">
            محل نمایش مدل سه‌بعدی کارشناسی (در مرحله بعدی اضافه می‌شود)
          </p>
        </Card>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <TelemetryBox
            label="وضعیت رنگ و بدنه"
            value="کاملاً بی‌رنگ (۱۲۰ میکرون)"
            tone="green"
          />
          <TelemetryBox
            label="موتور و گیربکس"
            value="سالم — بدون روغن‌ریزی"
          />
          <TelemetryBox
            label="امتیاز ارزش خرید"
            value="۸۹ از ۱۰۰"
            tone="green"
            numeric
          />
        </div>
      </ModalSheet>

      <DeleteAlert
        open={deleteAlertOpen}
        itemLabel="اتومات بی‌رنگ زیر ۱ میلیارد تو تهران"
        onCancel={() => setDeleteAlertOpen(false)}
        onConfirm={() => setDeleteAlertOpen(false)}
      />
    </div>
  );
}
