import type { Metadata } from "next";
import { Check } from "lucide-react";
import { AccountPlaceholder, BrandMark } from "@/components/ui/atoms/Avatar";
import { Badge } from "@/components/ui/atoms/Badge";
import { Card } from "@/components/ui/atoms/Card";
import { DealScoreRing } from "@/components/ui/atoms/DealScoreRing";
import { Skeleton } from "@/components/ui/atoms/Skeleton";
import { TelemetryBox } from "@/components/ui/molecules/TelemetryBox";
import { BodyPaintMap } from "@/features/search/components/BodyPaintMap";
import { CarSilhouette } from "@/features/search/components/CarSilhouette";
import { UiKitPlayground } from "./UiKitPlayground";

export const metadata: Metadata = {
  title: "سامانه طراحی اتمی | خودروچی",
  description: "پیش‌نمایش اتم‌ها و مولکول‌های رابط کاربری خودروچی",
};

export default function UiKitPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-3">
          <BrandMark size="lg" />
          <div>
            <h1 className="text-xl font-black text-ink sm:text-2xl">
              سامانه طراحی اتمی خودروچی
            </h1>
            <p className="mt-0.5 text-sm text-muted">
              اتم‌ها و مولکول‌های مستقل از فیچر، هماهنگ با توکن‌ها و چیدمان راست‌به‌چپ
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="blue">فاز ۱ • پایه</Badge>
          <AccountPlaceholder />
        </div>
      </header>

      <section aria-labelledby="badges-heading" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card padding="lg">
          <h2 id="badges-heading" className="text-base font-extrabold text-ink">
            نشان‌های وضعیت و پلتفرم
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="divar">دیوار</Badge>
            <Badge tone="bama">باما</Badge>
            <Badge tone="sheypoor">شیپور</Badge>
            <Badge tone="khodro45">خودرو ۴۵</Badge>
            <Badge tone="green" icon={<Check className="h-3 w-3" />}>
              بی‌رنگ • ۶۰ میلیون زیر بودجه
            </Badge>
            <Badge tone="amber" dot>
              یک لکه رنگ
            </Badge>
            <Badge tone="danger">خطای ارتباط</Badge>
            <Badge tone="neutral">منصفانه</Badge>
          </div>
        </Card>

        <Card padding="lg">
          <h2 className="text-base font-extrabold text-ink">
            حلقه امتیاز ارزش خرید
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2.5">
              <DealScoreRing score={86} />
              <div className="text-xs">
                <div className="font-extrabold text-green">معامله خوب</div>
                <div className="text-muted">۷۰ تا ۱۰۰</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <DealScoreRing score={62} />
              <div className="text-xs">
                <div className="font-extrabold text-muted">منصفانه</div>
                <div className="text-muted">۴۰ تا ۶۹</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <DealScoreRing score={34} />
              <div className="text-xs">
                <div className="font-extrabold text-amber">نیازمند بررسی</div>
                <div className="text-muted">کمتر از ۴۰</div>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section aria-labelledby="surfaces-heading" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card surface="default" padding="md">
          <div className="text-xs font-semibold text-muted">سطح پیش‌فرض</div>
          <div className="mt-1 text-sm font-extrabold text-ink">
            کارت اصلی
          </div>
        </Card>
        <Card surface="subtle" padding="md">
          <div className="text-xs font-semibold text-muted">سطح فرعی</div>
          <div className="mt-1 text-sm font-extrabold text-ink">
            بخش توکار
          </div>
        </Card>
        <Card surface="sketch" padding="md">
          <div className="text-xs font-semibold text-muted">استودیو سه‌بعدی</div>
          <div className="mt-1 text-sm font-extrabold text-sketch-ink">
            کارت کارشناسی
          </div>
        </Card>
      </section>

      <section aria-labelledby="telemetry-heading" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card padding="lg">
          <h2 id="telemetry-heading" className="text-base font-extrabold text-ink">
            جعبه‌های شاخص
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <TelemetryBox
              label="میانگین بازار"
              value="۹۹۰ میلیون تومان"
              numeric
            />
            <TelemetryBox
              label="وضعیت بدنه"
              value="کاملاً فابریک"
              tone="green"
            />
          </div>
        </Card>

        <Card padding="lg">
          <h2 className="text-base font-extrabold text-ink">
            اسکلت بارگذاری
          </h2>
          <div className="mt-4 flex items-center gap-3">
            <Skeleton shape="circle" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton shape="line" className="w-2/3" />
              <Skeleton shape="line" className="w-1/2" />
            </div>
            <Skeleton shape="pill" />
          </div>
        </Card>
      </section>

      <UiKitPlayground />

      <section aria-labelledby="car-visuals-heading" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card padding="lg">
          <h2 id="car-visuals-heading" className="text-base font-extrabold text-ink">
            سیلوئت جانبی خودرو
          </h2>
          <p className="mt-1 text-xs text-muted">
            نگاره برداری مبتنی بر توکن‌ها برای سربرگ کارت خودرو و خودروی متحرک نوار جستجو
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="grid place-items-center rounded-sm border border-line bg-paper-subtle p-3">
              <CarSilhouette tone="neutral" className="w-32" />
              <span className="mt-1.5 text-xs font-semibold text-muted">پیش‌فرض کارت</span>
            </div>
            <div className="grid place-items-center rounded-sm border border-line bg-blue-soft p-3">
              <CarSilhouette tone="blue" mirrored className="w-28" />
              <span className="mt-1.5 text-xs font-semibold text-blue">مسیر جستجو</span>
            </div>
            <div className="grid place-items-center rounded-sm border border-line bg-green-soft p-3">
              <CarSilhouette tone="green" className="w-32" />
              <span className="mt-1.5 text-xs font-semibold text-green">بی‌رنگ</span>
            </div>
            <div className="grid place-items-center rounded-sm border border-line bg-amber-soft p-3">
              <CarSilhouette tone="amber" className="w-32" />
              <span className="mt-1.5 text-xs font-semibold text-amber">دارای رنگ‌شدگی</span>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <h2 className="text-base font-extrabold text-ink">
            نقشه ۸ ناحیه‌ای رنگ بدنه
          </h2>
          <p className="mt-1 text-xs text-muted">
            تفکیک رنگ، خط‌چین و علامت ضربدر برای دسترس‌پذیری بدون اتکا به رنگ
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <BodyPaintMap
              size="md"
              showLegend
              bodyPaint={{
                hood: "painted",
                roof: "original",
                trunk: "original",
                fl: "original",
                fr: "painted",
                rl: "original",
                rr: "replaced",
                pillars: "original",
              }}
            />
            <div className="flex items-end gap-3 rounded-sm border border-line bg-paper px-3.5 py-3">
              <div className="flex flex-col items-center gap-1.5">
                <BodyPaintMap bodyPaint={{}} size="sm" />
                <span className="text-[11px] font-semibold text-green">فابریک</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <BodyPaintMap
                  bodyPaint={{ fl: "painted", rr: "painted" }}
                  size="sm"
                />
                <span className="text-[11px] font-semibold text-amber">۲ لکه</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <BodyPaintMap
                  bodyPaint={{ hood: "replaced", pillars: "painted" }}
                  size="sm"
                />
                <span className="text-[11px] font-semibold text-danger">ستون و تعویض</span>
              </div>
            </div>
          </div>
        </Card>
      </section>
    </main>
  );
}
