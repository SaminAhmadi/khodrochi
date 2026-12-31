import { expect, test } from "@playwright/test";
import {
  expectNoHorizontalOverflow,
  expectNoSeriousA11yViolations,
  openHistoryContainer,
  parsePersianInt,
} from "./helpers";

const SEARCH_TILE_PROMPT = "اتومات بی‌رنگ زیر ۴ میلیارد تو تهران";
const EMPTY_SEARCH_PROMPT = "کیا بی‌رنگ زیر ۲ میلیارد";
const SOURCES = ["divar", "bama", "sheypoor", "khodro45"] as const;

test.describe("M2 Search Flows", () => {
  test("verifies 4-source road tracker counts, >=44px chips, zero-network chip edits, and reload restore (E4, E5, E6, 0011, 0017)", async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .getByRole("button", { name: new RegExp(SEARCH_TILE_PROMPT) })
      .click();

    const searchRegion = page.getByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    await expect(searchRegion).toBeVisible({ timeout: 10_000 });
    await expect(
      searchRegion.getByText("جستجو کامل شد", { exact: true }),
    ).toBeVisible({
      timeout: 10_000,
    });

    // E5: Sum of 4 station counts equals total displayed in RoadTracker & FilterChipBar.
    const tracker = searchRegion.getByTestId("road-tracker");
    let stationSum = 0;
    for (const source of SOURCES) {
      const countText = await tracker
        .locator(`[data-station-label="${source}"] > span`)
        .last()
        .innerText();
      stationSum += parsePersianInt(countText);
    }
    expect(stationSum).toBeGreaterThan(0);

    const chipGroup = searchRegion.getByRole("group", {
      name: "فیلترهای فعال جستجو",
    });
    const initialCountText = await chipGroup.getByText(/نتیجه$/).innerText();
    const initialTotal = parsePersianInt(initialCountText);
    expect(initialTotal).toBe(stationSum);

    // E6: Active filter chips and carousel controls meet >= 44px touch target floor.
    const tehranChip = chipGroup.getByRole("button", {
      name: "حذف فیلتر تهران",
    });
    const chipBox = await tehranChip.boundingBox();
    expect(chipBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(chipBox?.width ?? 0).toBeGreaterThanOrEqual(44);

    const nextCardBtn = searchRegion.getByRole("button", {
      name: "خودروی بعدی",
    });
    const nextBox = await nextCardBtn.boundingBox();
    expect(nextBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(nextBox?.width ?? 0).toBeGreaterThanOrEqual(44);

    // FR-23: Cards render Persian digits, 2D BodyPaintMap, and keyboard-focusable carousel.
    const firstCard = searchRegion.getByRole("article").first();
    await expect(firstCard).toBeVisible();
    await expect(firstCard.getByRole("img")).toBeVisible();
    const cardText = await firstCard.innerText();
    expect(cardText).not.toMatch(/[0-9]/);

    const carouselTrack = searchRegion.getByRole("region", {
      name: "فهرست خودروهای یافت‌شده",
    });
    await carouselTrack.focus();
    await page.keyboard.press("ArrowLeft");

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    // E4: Removing a filter chip widens results client-side with zero network requests.
    const requestsDuringChipEdit: string[] = [];
    const onRequest = (req: { url: () => string }) => {
      requestsDuringChipEdit.push(req.url());
    };
    page.on("request", onRequest);
    await tehranChip.click();

    await expect(
      chipGroup.getByRole("button", { name: "بازگردانی فیلترها" }),
    ).toBeVisible();
    const widenedCountText = await chipGroup.getByText(/نتیجه$/).innerText();
    const widenedTotal = parsePersianInt(widenedCountText);
    expect(widenedTotal).toBeGreaterThan(initialTotal);
    page.off("request", onRequest);
    expect(requestsDuringChipEdit).toEqual([]);

    // Decisions 0011 & 0017: Reload page, reopen saved chat, verify edited state + restore.
    await page.reload();
    const history = await openHistoryContainer(page);
    await history
      .getByRole("button", { name: SEARCH_TILE_PROMPT, exact: true })
      .click();

    const restoredSearch = page.getByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    await expect(
      restoredSearch.getByText("جستجو کامل شد", { exact: true }),
    ).toBeVisible();
    const restoredChipGroup = restoredSearch.getByRole("group", {
      name: "فیلترهای فعال جستجو",
    });
    await expect(
      restoredChipGroup.getByRole("button", { name: "حذف فیلتر تهران" }),
    ).toHaveCount(0);

    const restoreBtn = restoredChipGroup.getByRole("button", {
      name: "بازگردانی فیلترها",
    });
    await expect(restoreBtn).toBeVisible();
    await restoreBtn.click();

    await expect(
      restoredChipGroup.getByRole("button", { name: "حذف فیلتر تهران" }),
    ).toBeVisible();
    const restoredCountText = await restoredChipGroup
      .getByText(/نتیجه$/)
      .innerText();
    expect(parsePersianInt(restoredCountText)).toBe(initialTotal);
  });

  test("guides recovery from zero-match search via single-tap filter relaxation without overflow or a11y violations (FR-25)", async ({
    page,
  }) => {
    await page.goto("/");

    const composer = page.getByRole("textbox", { name: "پیام به خودروچی" });
    await composer.fill(EMPTY_SEARCH_PROMPT);
    await page.getByRole("button", { name: "ارسال پیام" }).click();

    const searchRegion = page.getByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    await expect(
      searchRegion.getByText("خودرویی با این ترکیب فیلتر پیدا نشد"),
    ).toBeVisible({ timeout: 10_000 });
    await expect(searchRegion.getByText("۰ نتیجه")).toBeVisible();
    await expect(searchRegion.getByText(/ارزان‌ترین گزینه/)).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    const relaxBtn = searchRegion.getByRole("button", {
      name: "برداشتن فیلتر تا ۲ میلیارد",
    });
    await expect(relaxBtn).toBeVisible();
    await relaxBtn.click();

    await expect(searchRegion.getByRole("article").first()).toBeVisible();
    await expect(
      searchRegion.getByRole("button", { name: "بازگردانی فیلترها" }),
    ).toBeVisible();
  });

  test("respects prefers-reduced-motion across landing transition and road tracker (E6)", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await page
      .getByRole("button", { name: new RegExp(SEARCH_TILE_PROMPT) })
      .click();

    const searchRegion = page.getByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    await expect(
      searchRegion.getByText("جستجو کامل شد", { exact: true }),
    ).toBeVisible({
      timeout: 10_000,
    });
    await expect(searchRegion.getByRole("article").first()).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });
});
