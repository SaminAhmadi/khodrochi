"use client";

import { useState } from "react";
import { Button } from "@/components/ui/atoms/Button";
import { Card } from "@/components/ui/atoms/Card";
import {
  defaultCarRepository,
  type CarRepository,
} from "@/data/repositories/carRepository";
import { SearchResultBlock } from "@/features/search";
import type { SearchFilterCriteria } from "@/lib/filters/applyFilters";

type PresetId = "results" | "empty" | "error";

type Preset = {
  readonly label: string;
  readonly filters: SearchFilterCriteria;
};

const PRESETS: Readonly<Record<PresetId, Preset>> = {
  results: {
    label: "جستجوی نمونه",
    filters: {
      city: "تهران",
      gearbox: "automatic",
      bodyCondition: "clean",
      maxPriceToman: 4_000_000_000,
    },
  },
  empty: {
    label: "بدون نتیجه",
    filters: {
      brand: "کیا",
      bodyCondition: "clean",
      maxPriceToman: 2_000_000_000,
    },
  },
  error: {
    label: "خطای بارگذاری",
    filters: {
      city: "تهران",
      gearbox: "automatic",
      bodyCondition: "clean",
      maxPriceToman: 4_000_000_000,
    },
  },
};

const PRESET_ORDER: readonly PresetId[] = ["results", "empty", "error"];

/** Fails the first load to preview the error → retry path, then serves real data. */
function createFlakyRepository(): CarRepository {
  let attempts = 0;
  return {
    list: () => {
      attempts += 1;
      return attempts === 1
        ? Promise.reject(new Error("Simulated dataset load failure"))
        : defaultCarRepository.list();
    },
    getById: (id) => defaultCarRepository.getById(id),
  };
}

type Run = {
  readonly preset: PresetId;
  readonly key: number;
  readonly repository: CarRepository;
};

export function SearchResultBlockShowcase() {
  const [run, setRun] = useState<Run>({
    preset: "results",
    key: 0,
    repository: defaultCarRepository,
  });

  const startPreset = (preset: PresetId) => {
    setRun((prev) => ({
      preset,
      key: prev.key + 1,
      repository:
        preset === "error" ? createFlakyRepository() : defaultCarRepository,
    }));
  };

  return (
    <section aria-labelledby="search-block-heading" className="min-w-0">
      <Card padding="lg" className="min-w-0">
        <h2
          id="search-block-heading"
          className="text-base font-extrabold text-ink"
        >
          بلوک کامل پاسخ جستجو روی ۱۷۰ آگهی نمونه
        </h2>
        <p className="mt-1 text-xs text-muted">
          جاده جستجو، فیلترهای قابل حذف، کارت‌ها و حالت‌های بارگذاری، خطا و بدون
          نتیجه؛ همه فیلترها سمت کاربر و بدون درخواست تازه اجرا می‌شوند
        </p>

        <div
          role="group"
          aria-label="سناریوی نمایش"
          className="mt-4 flex flex-wrap gap-2"
        >
          {PRESET_ORDER.map((presetId) => (
            <Button
              key={presetId}
              variant={run.preset === presetId ? "accent" : "secondary"}
              size="md"
              pressed={run.preset === presetId}
              onClick={() => startPreset(presetId)}
            >
              {PRESETS[presetId].label}
            </Button>
          ))}
        </div>

        <div className="mt-4">
          <SearchResultBlock
            key={run.key}
            originalFilters={PRESETS[run.preset].filters}
            repository={run.repository}
            summary={
              <p className="text-sm leading-7 text-ink">
                آگهی‌های چهار پلتفرم رو با شرط‌هات بررسی کردم. هر فیلتر رو
                برداری، فهرست همین‌جا به‌روز می‌شه.
              </p>
            }
          />
        </div>
      </Card>
    </section>
  );
}
