import { expect, test } from "@playwright/test";

const workspacePresets = ["none", "ambient", "grid", "grain"];

test("workspace backdrop presets and intensity controls are interactive", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#backgrounds");

  const stage = page.locator(".demo-background-stage");
  const backdrop = stage.locator(".mf-backdrop");
  for (const preset of workspacePresets) {
    await page
      .getByRole("group", { name: "工作区背景" })
      .getByRole("button", {
        name: {
          none: "画布",
          ambient: "环境光",
          grid: "微网格",
          grain: "颗粒",
        }[preset],
      })
      .click();
    await expect(backdrop).toHaveAttribute("data-preset", preset);
  }

  await page
    .getByRole("group", { name: "背景强度" })
    .getByRole("button", { name: "强" })
    .click();
  await expect(backdrop).toHaveAttribute("data-intensity", "strong");
  await expect(stage.getByRole("heading", { name: "运行概览" })).toBeVisible();
});

test("media backdrops use product-owned assets and preserve content", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#component/MediaBackdrop");

  const stage = page.locator(".demo-doc-preview .mf-media-backdrop");
  const image = stage.locator("img");
  await expect(image).toHaveAttribute("src", /media-backdrop-product\.webp/);
  await expect
    .poll(() => image.evaluate((node) => node.complete && node.naturalWidth > 0))
    .toBe(true);
  await expect(stage.getByText("让真实产品成为主视觉", { exact: true })).toBeVisible();
});

test("background system preserves forced-color and responsive content access", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/#backgrounds");

  const section = page.locator("#backgrounds");
  await expect(page.locator(".demo-background-stage .mf-backdrop")).toBeHidden();
  await expect(section.getByRole("heading", { name: "运行概览" })).toBeVisible();

  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});
