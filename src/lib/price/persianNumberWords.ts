const HUNDREDS: Readonly<Record<string, number>> = {
  صد: 100,
  یکصد: 100,
  دویست: 200,
  سیصد: 300,
  چهارصد: 400,
  پانصد: 500,
  پونصد: 500,
  ششصد: 600,
  شیشصد: 600,
  هفتصد: 700,
  هشتصد: 800,
  نهصد: 900,
};

const TENS: Readonly<Record<string, number>> = {
  بیست: 20,
  سی: 30,
  چهل: 40,
  پنجاه: 50,
  شصت: 60,
  هفتاد: 70,
  هشتاد: 80,
  نود: 90,
};

const TEENS: Readonly<Record<string, number>> = {
  ده: 10,
  یازده: 11,
  دوازده: 12,
  سیزده: 13,
  چهارده: 14,
  پانزده: 15,
  پونزده: 15,
  شانزده: 16,
  شونزده: 16,
  هفده: 17,
  هیفده: 17,
  هجده: 18,
  هیجده: 18,
  نوزده: 19,
};

const UNITS: Readonly<Record<string, number>> = {
  یک: 1,
  یه: 1,
  دو: 2,
  سه: 3,
  چهار: 4,
  پنج: 5,
  شش: 6,
  شیش: 6,
  هفت: 7,
  هشت: 8,
  نه: 9,
};

export const PERSIAN_FRACTIONS: Readonly<Record<string, number>> = {
  نیم: 0.5,
  ربع: 0.25,
};

type WordToken = {
  value: number;
  requiredMinTier: number;
  nextMaxTier: number;
};

function classifyWord(word: string): WordToken | null {
  if (word in HUNDREDS) {
    return { value: HUNDREDS[word], requiredMinTier: 3, nextMaxTier: 2 };
  }
  if (word in TENS) {
    return { value: TENS[word], requiredMinTier: 2, nextMaxTier: 1 };
  }
  if (word in TEENS) {
    // Teens (10..19) can follow hundreds but never tens (e.g. "بیست و دوازده").
    return { value: TEENS[word], requiredMinTier: 2, nextMaxTier: 0 };
  }
  if (word in UNITS) {
    return { value: UNITS[word], requiredMinTier: 1, nextMaxTier: 0 };
  }
  if (word in PERSIAN_FRACTIONS) {
    return {
      value: PERSIAN_FRACTIONS[word],
      requiredMinTier: 0,
      nextMaxTier: -1,
    };
  }
  return null;
}

/**
 * Parses normalized Persian spoken number phrases (0 < n < 1000, plus `نیم`/`ربع`),
 * e.g. `"یک و نیم"` -> `1.5`, `"پونصد"` -> `500`, `"دویست و پنجاه"` -> `250`.
 */
export function parsePersianNumberWords(normalizedPhrase: string): number | null {
  const words = normalizedPhrase.split(" ").filter(Boolean);
  if (words.length === 0) return null;

  let total = 0;
  let maxAllowedTier = 3;
  let expectingWord = true;
  let seenValue = false;

  for (const word of words) {
    if (word === "و") {
      if (expectingWord || !seenValue) return null;
      expectingWord = true;
      continue;
    }

    const token = classifyWord(word);
    if (!token || token.requiredMinTier > maxAllowedTier) return null;

    total += token.value;
    maxAllowedTier = token.nextMaxTier;
    expectingWord = false;
    seenValue = true;
  }

  return expectingWord ? null : total;
}
