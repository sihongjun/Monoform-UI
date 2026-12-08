import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const chartComponents = [
  "Sparkline",
  "LineChart",
  "BarChart",
  "DonutChart",
  "RadialGauge",
] as const;

test("chart component pages expose rendered, responsive examples", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });

  for (const component of chartComponents) {
    await page.goto(`/#component/${component}`);
    await expect(page.getByRole("heading", { name: component, level: 1 })).toBeVisible();
    await expect(page.locator(".demo-doc-preview .mf-chart").first()).toBeVisible();
    await expect(page.getByText("参考文档", { exact: true }).first()).toBeVisible();
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#component/LineChart");
  await expect(page.locator(".demo-doc-preview .mf-chart").first()).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});

test("line and bar charts support keyboard data navigation", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Chart keyboard flow runs on Chromium");
  await page.goto("/#component/LineChart");
  const linePlot = page.locator(".demo-doc-preview [role=application]").first();
  await linePlot.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.locator(".demo-doc-preview .mf-chart__tooltip").first(),
  ).toBeVisible();

  await page.goto("/#component/BarChart");
  const barPlot = page.locator(".demo-doc-preview [role=application]").first();
  await barPlot.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.locator(".demo-doc-preview .mf-chart__tooltip").first(),
  ).toBeVisible();
});

test("chart pages pass Axe in both themes", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "Chart Axe audit runs on Chromium");
  test.setTimeout(120_000);

  for (const component of chartComponents) {
    await page.goto(`/#component/${component}`);
    for (const theme of ["dark", "light"] as const) {
      await page
        .getByRole("group", { name: "预览主题" })
        .getByRole("button", { name: theme === "light" ? "浅色" : "深色" })
        .click();
      await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
        "data-mf-theme",
        theme,
      );
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations, `${component}-${theme}`).toEqual([]);
    }
  }
});
