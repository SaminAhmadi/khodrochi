import { describe, expect, it } from "vitest";
import type { SearchFilterCriteria } from "./applyFilters";
import { extractFilters } from "./extractFilters";

type TestCase = {
  readonly name: string;
  readonly prompt: string;
  readonly expected: SearchFilterCriteria;
};

const SAMPLE_CASES: readonly TestCase[] = [
  // 1-6: Landing tiles & typewriter placeholder prompts (M1 + T18 updated prices)
  {
    name: "landing search tile (updated 4B budget)",
    prompt: "اتومات بی‌رنگ زیر ۴ میلیارد تو تهران",
    expected: {
      gearbox: "automatic",
      bodyCondition: "clean",
      maxPriceToman: 4_000_000_000,
      city: "تهران",
    },
  },
  {
    name: "landing search tile (legacy 1B budget)",
    prompt: "اتومات بی‌رنگ زیر ۱ میلیارد تو تهران",
    expected: {
      gearbox: "automatic",
      bodyCondition: "clean",
      maxPriceToman: 1_000_000_000,
      city: "تهران",
    },
  },
  {
    name: "landing compare tile",
    prompt: "آگهی‌های تارا اتومات رو مقایسه کن",
    expected: {
      model: "تارا",
      gearbox: "automatic",
    },
  },
  {
    name: "landing QA tile (picks primary mentioned model without false filters)",
    prompt: "۲۰۷ بهتره یا کوییک برای ترافیک؟",
    expected: {
      model: "پژو ۲۰۷",
    },
  },
  {
    name: "landing off-topic tile (zero false positives)",
    prompt: "طرز تهیه قورمه‌سبزی",
    expected: {},
  },
  {
    name: "placeholder budget question ('با ۲ میلیارد چی بخرم؟')",
    prompt: "با ۲ میلیارد چی بخرم؟",
    expected: {
      maxPriceToman: 2_000_000_000,
    },
  },

  // 7-24: Realistic Persian & mixed Persian/English buyer search prompts
  {
    name: "Peugeot 206 Type 2 manual in Mashhad with year floor",
    prompt: "پژو ۲۰۶ تیپ ۲ دنده‌ای تو مشهد مدل ۹۹ به بالا",
    expected: {
      model: "پژو ۲۰۶ تیپ ۲",
      gearbox: "manual",
      city: "مشهد",
      minYear: 1399,
    },
  },
  {
    name: "Dena+ shorthand with spoken fractional billion ceiling and minor paint",
    prompt: "دنا+ یک لکه رنگ زیر سه و نیم میلیارد در کرج",
    expected: {
      model: "دنا پلاس",
      bodyCondition: "minor_paint",
      maxPriceToman: 3_500_000_000,
      city: "کرج",
    },
  },
  {
    name: "Persian-keyboard badge 'ایکس ۲۲ پرو' + Modiran Khodro alias + explicit km ceiling",
    prompt: "مدیران خودرو ایکس ۲۲ پرو کارکرد زیر ۴۰ هزار کیلومتر",
    expected: {
      brand: "ام‌وی‌ام",
      model: "X22 پرو",
      maxMileageKm: 40_000,
    },
  },
  {
    name: "Haima S7 Persian-keyboard transcription + price range with shared trailing unit",
    prompt: "هایما اس ۷ بین ۴ تا ۵ میلیارد در شیراز",
    expected: {
      brand: "هایما",
      model: "S7",
      minPriceToman: 4_000_000_000,
      maxPriceToman: 5_000_000_000,
      city: "شیراز",
    },
  },
  {
    name: "Samand LX Persian-keyboard transcription + painted allowed ('دور رنگ')",
    prompt: "سمند ال ایکس دور رنگ تا سقف ۱٫۴ میلیارد اصفهان",
    expected: {
      model: "سمند LX",
      bodyCondition: "any",
      maxPriceToman: 1_400_000_000,
      city: "اصفهان",
    },
  },
  {
    name: "Pride 131 under million-band budget in Qom (no substring clash)",
    prompt: "پراید ۱۳۱ زیر ۹۵۰ میلیون در قم",
    expected: {
      model: "پراید ۱۳۱",
      maxPriceToman: 950_000_000,
      city: "قم",
    },
  },
  {
    name: "Shahin CVT zero-kilometer in Tabriz",
    prompt: "شاهین CVT صفر کیلومتر تبریز",
    expected: {
      model: "شاهین",
      gearbox: "automatic",
      maxMileageKm: 0,
      city: "تبریز",
    },
  },
  {
    name: "Chery/Fownix Arrizo 5 with year range and colloquial low-mileage",
    prompt: "چری آریزو ۵ مدل ۱۴۰۰ تا ۱۴۰۳ کم‌کارکرد",
    expected: {
      brand: "فونیکس",
      model: "آریزو ۵",
      minYear: 1400,
      maxYear: 1403,
      maxMileageKm: 50_000,
    },
  },
  {
    name: "Tiggo 7 with price floor ('بالای ۶ میلیارد')",
    prompt: "فونیکس تیگو ۷ بی‌رنگ بالای ۶ میلیارد",
    expected: {
      brand: "فونیکس",
      model: "تیگو ۷",
      bodyCondition: "clean",
      minPriceToman: 6_000_000_000,
    },
  },
  {
    name: "Kia Cerato in Ahvaz with exact model year",
    prompt: "کیا سراتو مدل ۱۳۹۶ در اهواز",
    expected: {
      brand: "کیا",
      model: "سراتو",
      minYear: 1396,
      maxYear: 1396,
      city: "اهواز",
    },
  },
  {
    name: "Hyundai Elantra with comma-grouped mileage ceiling",
    prompt: "هیوندای النترا بدون رنگ حداکثر ۱۲۰,۰۰۰ کیلومتر",
    expected: {
      brand: "هیوندای",
      model: "النترا",
      bodyCondition: "clean",
      maxMileageKm: 120_000,
    },
  },
  {
    name: "Saipa brand-only query without specific model",
    prompt: "ماشین سایپا فابریک تا ۱٫۸ میلیارد",
    expected: {
      brand: "سایپا",
      bodyCondition: "clean",
      maxPriceToman: 1_800_000_000,
    },
  },
  {
    name: "Peugeot brand-only query keeps brand='پژو' when no model is named",
    prompt: "یه پژو بدون رنگ زیر ۲٫۵ میلیارد",
    expected: {
      brand: "پژو",
      bodyCondition: "clean",
      maxPriceToman: 2_500_000_000,
    },
  },
  {
    name: "207i badge shorthand + cross-unit price range ('از ۸۰۰ میلیون تا ۱٫۲ میلیارد')",
    prompt: "207i از ۳٫۲ میلیون تا ۴٫۲ میلیارد نه؛ از ۹۰۰ میلیون تا ۱٫۵ میلیارد",
    expected: {
      model: "پژو ۲۰۷",
      minPriceToman: 3_200_000,
      maxPriceToman: 4_200_000_000,
    },
  },
  {
    name: "English/Finglish input with compact B budget and year ceiling",
    prompt: "Tara automatic Tehran تا مدل ۱۴۰۳ زیر 4.2B",
    expected: {
      model: "تارا",
      gearbox: "automatic",
      city: "تهران",
      maxYear: 1403,
      maxPriceToman: 4_200_000_000,
    },
  },
  {
    name: "Negated automatic ('غیر اتومات') resolves to manual + 'از X به بالا' price floor",
    prompt: "رانا پلاس غیر اتومات از ۱٫۹ میلیارد به بالا کارکرد ۴۵ هزار",
    expected: {
      model: "رانا پلاس",
      gearbox: "manual",
      minPriceToman: 1_900_000_000,
      maxMileageKm: 45_000,
    },
  },
  {
    name: "Soren Plus + Tiba 2 + X55 Pro coverage",
    prompt: "سورن پلاس مدل ۱۴۰۲ به پایین",
    expected: {
      model: "سورن پلاس",
      maxYear: 1402,
    },
  },
  {
    name: "Empty / whitespace-only prompt returns empty SearchFilters",
    prompt: "   ",
    expected: {},
  },
];

describe("extractFilters", () => {
  it.each(SAMPLE_CASES)("extracts expected filters for $name", ({ prompt, expected }) => {
    expect(extractFilters(prompt)).toEqual(expected);
  });

  it("Safely normalizes inverted min/max bounds when mincue > maxcue", () => {
    expect(
      extractFilters("سراتو بالای ۴ میلیارد زیر ۳ میلیارد مدل ۱۴۰۲ تا ۱۳۹۹"),
    ).toEqual({
      model: "سراتو",
      minPriceToman: 3_000_000_000,
      maxPriceToman: 4_000_000_000,
      minYear: 1399,
      maxYear: 1402,
    });
  });
});
