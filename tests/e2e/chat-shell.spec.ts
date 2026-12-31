import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const SAMPLE_PROMPT = "اتومات بی‌رنگ زیر ۴ میلیارد تو تهران";
const WCAG_AA_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

async function expectNoSeriousA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(WCAG_AA_TAGS)
    .analyze();

  const serious = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );
  const summary = serious.map(
    (v) =>
      `${v.impact ?? "unknown"}: ${v.id} (${v.help}) → ${v.nodes
        .map((n) => n.target.join(" "))
        .join(", ")}`,
  );

  expect(summary, `Accessibility violations:\n${summary.join("\n")}`).toEqual(
    [],
  );
}

async function openHistoryContainer(
  page: Page,
  isMobileViewport: boolean,
): Promise<Locator> {
  if (isMobileViewport) {
    await page.getByRole("button", { name: "باز کردن تاریخچه گفتگوها" }).click();
    const drawer = page.getByRole("dialog", { name: "تاریخچه گفتگوها" });
    await expect(drawer).toBeVisible();
    return drawer;
  }

  const aside = page.getByRole("complementary", { name: "نوار گفتگوها" });
  await expect(aside).toBeVisible();
  return aside;
}

test.describe("M1/M2 Chat Shell", () => {
  test("renders Persian RTL landing state without overflow or WCAG AA violations", async ({
    page,
  }) => {
    await page.goto("/");

    const html = page.locator("html");
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(html).toHaveAttribute("lang", "fa");

    await expect(
      page.getByRole("heading", { name: "سلام! دنبال چه ماشینی هستی؟" }),
    ).toBeVisible();

    const suggestionGroup = page.getByRole("group", {
      name: "پیشنهادهای شروع گفتگو",
    });
    await expect(suggestionGroup.getByRole("button")).toHaveCount(4);

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });

  test("sends prompt, streams search reply + cards, persists across reload, and guards deletion", async ({
    page,
  }) => {
    const viewport = page.viewportSize();
    const isMobileViewport = (viewport?.width ?? 1440) < 1024;

    await page.goto("/");

    await page.getByRole("button", { name: new RegExp(SAMPLE_PROMPT) }).click();

    const thread = page.getByRole("region", { name: "متن گفتگو" });
    await expect(thread).toBeVisible();
    await expect(thread.getByText(SAMPLE_PROMPT)).toBeVisible();

    // Wait for streaming and lazy cars.json search loading to settle.
    await expect(thread).not.toHaveAttribute("aria-busy", "true", {
      timeout: 10_000,
    });
    const searchRegion = thread.getByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    await expect(searchRegion).toBeVisible();
    await expect(searchRegion).not.toHaveAttribute("aria-busy", "true", {
      timeout: 10_000,
    });
    await expect(thread.getByText(/بررسی کردم/)).toBeVisible();
    await expect(searchRegion.getByRole("article").first()).toBeVisible();
    await expect(page.getByRole("textbox")).toBeEnabled();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    // Reload and verify the saved session restores from localStorage.
    await page.reload();

    const history = await openHistoryContainer(page, isMobileViewport);
    const savedSessionButton = history.getByRole("button", {
      name: SAMPLE_PROMPT,
      exact: true,
    });
    await expect(savedSessionButton).toBeVisible();
    await savedSessionButton.click();

    const restoredThread = page.getByRole("region", { name: "متن گفتگو" });
    await expect(restoredThread.getByText(SAMPLE_PROMPT)).toBeVisible();
    await expect(restoredThread.getByText(/بررسی کردم/)).toBeVisible();
    const restoredSearch = restoredThread.getByRole("region", {
      name: "نتایج جستجوی خودرو",
    });
    await expect(restoredSearch.getByRole("article").first()).toBeVisible();

    // Verify DeleteAlert: safe Cancel focus, Escape isolation, then confirm delete.
    const historyForDelete = isMobileViewport
      ? await openHistoryContainer(page, true)
      : history;

    const deleteTrigger = historyForDelete.getByRole("button", {
      name: new RegExp(`^حذف گفتگوی`),
    });
    await deleteTrigger.click();

    const deleteDialog = page.getByRole("dialog", { name: "حذف این گفتگو؟" });
    await expect(deleteDialog).toBeVisible();
    await expect(
      deleteDialog.getByRole("button", { name: "انصراف" }),
    ).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(deleteDialog).toBeHidden();
    await expect(deleteTrigger).toBeVisible();

    await deleteTrigger.click();
    await expect(deleteDialog).toBeVisible();
    await deleteDialog.getByRole("button", { name: "حذف گفتگو" }).click();
    await expect(deleteDialog).toBeHidden();
    await expect(
      historyForDelete.getByText("هنوز گفتگویی ذخیره نشده"),
    ).toBeVisible();
  });
});
