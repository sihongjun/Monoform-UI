import { expect, test } from "@playwright/test";

test("image generation controls remain interactive", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/#image-effects");
  const section = page.locator("#image-effects");
  await expect(section.getByRole("button", { name: "加载并揭示" })).toBeEnabled();
  await section.getByRole("button", { name: "加载并揭示" }).click();
  await expect(section.locator(".mf-image-generation")).toHaveAttribute(
    "data-phase",
    /revealing|visible/,
  );
  expect(errors).toEqual([]);
});

test("voice ring exposes all semantic colors", async ({ page }) => {
  await page.goto("/#motion-effects");
  const gallery = page.locator(".demo-voice-ring-gallery");
  await expect(gallery.getByText("中性光谱", { exact: true })).toBeVisible();
  await expect(gallery.getByText("积极", { exact: true })).toBeVisible();
  await expect(gallery.getByText("冷静", { exact: true })).toBeVisible();
  await expect(gallery.getByText("消极", { exact: true })).toBeVisible();
});

test("thinking orbs expose compact and horizontal status variants", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#motion-effects");

  const sizeMatrix = page.getByLabel("Thinking Orb 尺寸矩阵");
  const cells = sizeMatrix.locator(".demo-orb-size-cell");
  await expect(cells).toHaveCount(3);
  await expect(cells.nth(0).locator("canvas")).toHaveCSS("width", "64px");
  await expect(cells.nth(1).locator("canvas")).toHaveCSS("width", "32px");
  await expect(cells.nth(2).locator("canvas")).toHaveCSS("width", "20px");

  const statuses = page.locator(".demo-orb-status-list .mf-thinking-orb-status");
  await expect(statuses).toHaveCount(5);
  await expect(statuses.nth(0)).toContainText("正在工作");
  await expect(statuses.nth(0)).toContainText("8 秒");
  await expect(statuses.nth(3)).toContainText("正在生成");
  await expect(statuses.nth(3)).toHaveAttribute("data-size", "20");
  await expect(statuses.locator("canvas").first()).toHaveAttribute("aria-hidden", "true");
});

test("thinking orb variants do not overflow responsive layouts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const width of [360, 768, 1200]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#motion-effects");
    const dimensions = await page
      .locator(".demo-thinking-orb-suite")
      .evaluate((element) => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        suiteRight: element.getBoundingClientRect().right,
      }));
    expect(dimensions.scrollWidth, `${width}px document overflow`).toBeLessThanOrEqual(
      dimensions.clientWidth,
    );
    expect(dimensions.suiteRight, `${width}px suite overflow`).toBeLessThanOrEqual(
      dimensions.clientWidth,
    );
  }
});
