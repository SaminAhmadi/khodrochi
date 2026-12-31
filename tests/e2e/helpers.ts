import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page } from "@playwright/test";

const WCAG_AA_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

const PERSIAN_DIGIT_BASE = "۰".charCodeAt(0);

export function parsePersianInt(text: string): number {
  const ascii = text
    .replace(/[۰-۹]/g, (digit) =>
      String(digit.charCodeAt(0) - PERSIAN_DIGIT_BASE),
    )
    .replace(/[^\d]/g, "");
  return Number(ascii);
}

export function isMobileViewport(page: Page): boolean {
  return (page.viewportSize()?.width ?? 1440) < 1024;
}

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

export async function expectNoSeriousA11yViolations(page: Page): Promise<void> {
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

export async function openHistoryContainer(page: Page): Promise<Locator> {
  if (isMobileViewport(page)) {
    await page.getByRole("button", { name: "باز کردن تاریخچه گفتگوها" }).click();
    const drawer = page.getByRole("dialog", { name: "تاریخچه گفتگوها" });
    await expect(drawer).toBeVisible();
    return drawer;
  }

  const aside = page.getByRole("complementary", { name: "نوار گفتگوها" });
  await expect(aside).toBeVisible();
  return aside;
}
