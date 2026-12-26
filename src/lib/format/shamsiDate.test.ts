import { describe, expect, it } from "vitest";
import { dateToShamsiYear } from "./shamsiDate";

describe("dateToShamsiYear", () => {
  it("converts Gregorian dates across Nowruz boundaries accurately in Asia/Tehran", () => {
    expect(dateToShamsiYear(new Date("2026-03-19T12:00:00.000Z"))).toBe(1404);
    expect(dateToShamsiYear(new Date("2026-03-22T12:00:00.000Z"))).toBe(1405);
    expect(dateToShamsiYear(new Date("2026-12-19T12:00:00.000Z"))).toBe(1405);
    expect(dateToShamsiYear(new Date("2021-06-15T00:00:00.000Z"))).toBe(1400);
  });

  it("throws RangeError when given an invalid Date", () => {
    expect(() => dateToShamsiYear(new Date("not-a-date"))).toThrow(RangeError);
  });
});
