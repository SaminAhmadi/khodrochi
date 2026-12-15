import { describe, expect, it } from "vitest";
import { toPersianDigits } from "./persian";

describe("toPersianDigits", () => {
  it("converts numeric values to Persian digits", () => {
    expect(toPersianDigits(0)).toBe("۰");
    expect(toPersianDigits(89)).toBe("۸۹");
    expect(toPersianDigits(1401)).toBe("۱۴۰۱");
  });

  it("converts digits inside mixed Persian strings without altering non-digits", () => {
    expect(toPersianDigits("940 میلیون تومان")).toBe("۹۴۰ میلیون تومان");
    expect(toPersianDigits("پژو 207 مدل 1402")).toBe("پژو ۲۰۷ مدل ۱۴۰۲");
  });
});
