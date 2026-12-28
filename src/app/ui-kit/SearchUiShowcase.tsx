import { Card } from "@/components/ui/atoms/Card";
import { BodyPaintMap } from "@/features/search/components/BodyPaintMap";
import {
  CarCarousel,
  type CarCarouselItem,
} from "@/features/search/components/CarCarousel";
import { CarSilhouette } from "@/features/search/components/CarSilhouette";
import type { Car } from "@/lib/schemas/car.schema";
import { FilterChipShowcase } from "./FilterChipShowcase";
import { RoadTrackerShowcase } from "./RoadTrackerShowcase";
import { SearchResultBlockShowcase } from "./SearchResultBlockShowcase";

const CLEAN_PANELS: Car["bodyPaint"] = {
  hood: "original",
  roof: "original",
  trunk: "original",
  fl: "original",
  fr: "original",
  rl: "original",
  rr: "original",
  pillars: "original",
};

const SHOWCASE_CAROUSEL_ITEMS: readonly CarCarouselItem[] = [
  {
    car: {
      id: "uikit-car-1",
      source: "divar",
      brand: "ایران‌خودرو",
      model: "تارا",
      trim: "اتوماتیک V4",
      year: 1404,
      mileageKm: 18_500,
      priceToman: 3_760_000_000,
      city: "تهران",
      gearbox: "automatic",
      bodyPaint: CLEAN_PANELS,
      postedAt: "2026-12-18T12:00:00.000Z",
    },
    matchReason: "بی‌رنگ · ۲۴۰ میلیون زیر سقف بودجه",
  },
  {
    car: {
      id: "uikit-car-2",
      source: "bama",
      brand: "ام‌وی‌ام",
      model: "X22 پرو",
      trim: "اکسلنت",
      year: 1403,
      mileageKm: 31_000,
      priceToman: 3_490_000_000,
      city: "تهران",
      gearbox: "automatic",
      bodyPaint: CLEAN_PANELS,
      postedAt: "2026-12-17T09:30:00.000Z",
    },
    matchReason: "بی‌رنگ · ۵۱۰ میلیون زیر سقف بودجه",
  },
  {
    car: {
      id: "uikit-car-3",
      source: "sheypoor",
      brand: "سایپا",
      model: "شاهین",
      trim: "اتوماتیک پلاس",
      year: 1403,
      mileageKm: 42_500,
      priceToman: 2_820_000_000,
      city: "کرج",
      gearbox: "automatic",
      bodyPaint: {
        ...CLEAN_PANELS,
        fr: "painted",
      },
      postedAt: "2026-12-15T14:20:00.000Z",
    },
    matchReason: "۱ لکه رنگ جزئی · ۱٫۱۸ میلیارد زیر سقف بودجه",
  },
  {
    car: {
      id: "uikit-car-4",
      source: "khodro45",
      brand: "سایپا",
      model: "پراید ۱۳۱",
      year: 1398,
      mileageKm: 112_000,
      priceToman: 940_000_000,
      city: "اصفهان",
      gearbox: "manual",
      bodyPaint: {
        ...CLEAN_PANELS,
        hood: "painted",
        rr: "replaced",
      },
      postedAt: "2026-12-12T08:00:00.000Z",
    },
    matchReason: "در محدوده بودجه · اصفهان",
  },
];

const SHOWCASE_CARS: readonly Car[] = SHOWCASE_CAROUSEL_ITEMS.map(
  (item) => item.car,
);

export function SearchUiShowcase() {
  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="car-visuals-heading"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <Card padding="lg">
          <h2
            id="car-visuals-heading"
            className="text-base font-extrabold text-ink"
          >
            سیلوئت جانبی خودرو
          </h2>
          <p className="mt-1 text-xs text-muted">
            نگاره برداری مبتنی بر توکن‌ها برای سربرگ کارت خودرو و خودروی متحرک
            نوار جستجو
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="grid place-items-center rounded-sm border border-line bg-paper-subtle p-3">
              <CarSilhouette tone="neutral" className="w-32" />
              <span className="mt-1.5 text-xs font-semibold text-muted">
                پیش‌فرض کارت
              </span>
            </div>
            <div className="grid place-items-center rounded-sm border border-line bg-blue-soft p-3">
              <CarSilhouette tone="blue" mirrored className="w-28" />
              <span className="mt-1.5 text-xs font-semibold text-blue">
                مسیر جستجو
              </span>
            </div>
            <div className="grid place-items-center rounded-sm border border-line bg-green-soft p-3">
              <CarSilhouette tone="green" className="w-32" />
              <span className="mt-1.5 text-xs font-semibold text-green">
                بی‌رنگ
              </span>
            </div>
            <div className="grid place-items-center rounded-sm border border-line bg-amber-soft p-3">
              <CarSilhouette tone="amber" className="w-32" />
              <span className="mt-1.5 text-xs font-semibold text-amber">
                دارای رنگ‌شدگی
              </span>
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
                <span className="text-[11px] font-semibold text-green">
                  فابریک
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <BodyPaintMap
                  bodyPaint={{ fl: "painted", rr: "painted" }}
                  size="sm"
                />
                <span className="text-[11px] font-semibold text-amber">
                  ۲ لکه
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <BodyPaintMap
                  bodyPaint={{ hood: "replaced", pillars: "painted" }}
                  size="sm"
                />
                <span className="text-[11px] font-semibold text-danger">
                  ستون و تعویض
                </span>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section aria-labelledby="car-carousel-heading" className="min-w-0">
        <Card padding="lg" className="min-w-0">
          <h2
            id="car-carousel-heading"
            className="text-base font-extrabold text-ink"
          >
            کارت خودرو و ردیف اسکرول افقی
          </h2>
          <p className="mt-1 text-xs text-muted">
            اسکرول اسنپ راست‌به‌چپ با پیمایش صفحه‌کلید، اعداد فارسی هم‌عرض و
            حالت اسکلت بارگذاری
          </p>

          <div className="mt-4">
            <CarCarousel items={SHOWCASE_CAROUSEL_ITEMS} />
          </div>

          <div className="mt-4 border-t border-line pt-4">
            <div className="mb-2.5 text-xs font-bold text-muted">
              حالت بارگذاری (اسکلت هم‌اندازه بدون جابه‌جایی چیدمان)
            </div>
            <CarCarousel items={[]} loading skeletonCount={3} />
          </div>
        </Card>
      </section>
      <FilterChipShowcase cars={SHOWCASE_CARS} />

      <RoadTrackerShowcase />

      <SearchResultBlockShowcase />
    </div>
  );
}
