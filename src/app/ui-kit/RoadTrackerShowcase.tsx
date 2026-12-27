"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/atoms/Button";
import { Card } from "@/components/ui/atoms/Card";
import { RoadTracker } from "@/features/search/components/RoadTracker";
import type { PerSourceCounts } from "@/lib/filters/applyFilters";

const SHOWCASE_COUNTS: PerSourceCounts = {
  divar: 18,
  bama: 12,
  sheypoor: 7,
  khodro45: 5,
};

export function RoadTrackerShowcase() {
  const [replayKey, setReplayKey] = useState(0);
  const [animateOnMount, setAnimateOnMount] = useState(false);

  return (
    <section
      aria-labelledby="road-tracker-heading"
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="road-tracker-heading"
              className="text-base font-extrabold text-ink"
            >
              نوار پیشرفت جستجو در ۴ پلتفرم
            </h2>
            <p className="mt-1 text-xs text-muted">
              شمارش واقعی آگهی‌ها به تفکیک دیوار، باما، شیپور و خودرو ۴۵ با خلاصه
              صوتی صفحه‌خوان
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<Play className="h-3.5 w-3.5" />}
            onClick={() => {
              setAnimateOnMount(true);
              setReplayKey((prev) => prev + 1);
            }}
          >
            پخش حرکت
          </Button>
        </div>

        <div className="mt-4">
          <RoadTracker
            key={replayKey}
            counts={SHOWCASE_COUNTS}
            animate={animateOnMount}
          />
        </div>
      </Card>

      <Card padding="lg">
        <h2 className="text-base font-extrabold text-ink">
          حالت در حال بررسی پلتفرم‌ها
        </h2>
        <p className="mt-1 text-xs text-muted">
          نمایش اولیه هنگام بارگذاری مجموعه آگهی‌ها پیش از تکمیل شمارش
        </p>

        <div className="mt-4">
          <RoadTracker counts={SHOWCASE_COUNTS} loading />
        </div>
      </Card>
    </section>
  );
}
