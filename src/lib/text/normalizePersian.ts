const PERSIAN_DIGIT_BASE = 0x06f0;
const ARABIC_DIGIT_BASE = 0x0660;
const ASCII_DIGIT_BASE = 0x30;

const PERSIAN_DIGITS_RE = /[\u06F0-\u06F9]/g;
const ARABIC_DIGITS_RE = /[\u0660-\u0669]/g;

const LETTER_FOLD_MAP: Readonly<Record<string, string>> = {
  "\u064A": "ی", // Arabic Yeh (ي)
  "\u0649": "ی", // Alef Maksura (ى)
  "\u0626": "ی", // Yeh with Hamza above (ئ — e.g. کوئیک -> کوییک)
  "\u0643": "ک", // Arabic Kaf (ك)
  "\u0624": "و", // Waw with Hamza above (ؤ — e.g. سؤال -> سوال)
  "\u0629": "ه", // Teh Marbuta (ة)
  "\u06C0": "ه", // Heh with Yeh above (ۀ)
  "\u06D5": "ه", // Ae / Kurdish Heh (ە)
  "\u06BE": "ه", // Heh Doachashmee (ھ)
  "\u0622": "ا", // Alef with Madda (آ)
  "\u0623": "ا", // Alef with Hamza above (أ)
  "\u0625": "ا", // Alef with Hamza below (إ)
  "\u0671": "ا", // Alef Wasla (ٱ)
};

const LETTER_FOLD_RE =
  /[\u064A\u0649\u0626\u0643\u0624\u0629\u06C0\u06D5\u06BE\u0622\u0623\u0625\u0671]/g;
const DIACRITICS_TATWEEL_HAMZA_RE = /[\u0621\u0640\u064B-\u065F\u0670]/g;
const INVISIBLE_MARKS_RE =
  /[\u00AD\u061C\u200B\u200D\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
const SPACE_VARIANTS_RE = /[\u200C\u00A0\s]+/g;

/**
 * Converts Persian (`۰-۹`) and Arabic-Indic (`٠-٩`) digits to ASCII `0-9`.
 */
export function toAsciiDigits(input: string): string {
  return input
    .replace(PERSIAN_DIGITS_RE, (ch) =>
      String.fromCharCode(
        ch.charCodeAt(0) - PERSIAN_DIGIT_BASE + ASCII_DIGIT_BASE,
      ),
    )
    .replace(ARABIC_DIGITS_RE, (ch) =>
      String.fromCharCode(
        ch.charCodeAt(0) - ARABIC_DIGIT_BASE + ASCII_DIGIT_BASE,
      ),
    );
}

/**
 * Word-preserving Persian/mixed text normalizer for deterministic parsing
 * (never for UI display): applies Unicode NFKC (presentation forms & fullwidth),
 * strips bidi/invisible marks, folds Arabic/Persian letter variants (including
 * hamza carriers `ئ`/`ؤ`), removes diacritics/tatweel/standalone hamza, turns
 * ZWNJ/whitespace runs into single spaces, folds digits to ASCII, and lowercases.
 */
export function normalizePersian(input: string): string {
  return toAsciiDigits(input.normalize("NFKC"))
    .replace(INVISIBLE_MARKS_RE, "")
    .replace(LETTER_FOLD_RE, (ch) => LETTER_FOLD_MAP[ch])
    .replace(DIACRITICS_TATWEEL_HAMZA_RE, "")
    .replace(SPACE_VARIANTS_RE, " ")
    .trim()
    .toLowerCase();
}

/**
 * Space-insensitive comparison key built on `normalizePersian` so mobile
 * compound inputs without spaces or ZWNJ (`بیرنگ`, `ایرانخودرو`, `دناپلاس`,
 * `تیبا۲`, `x22پرو`) match canonical brand/model/city/keyword strings.
 */
export function toPersianSearchKey(input: string): string {
  return normalizePersian(input).replace(/ /g, "");
}
