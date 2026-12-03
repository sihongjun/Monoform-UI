import { expect, test } from "@playwright/test";

const workspacePresets = ["grid", "blueprint", "aura", "grain"];
const mediaPresets = ["orbital-field", "monolith-field", "signal-lattice", "optical-fog"];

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
          grid: "微网格",
          blueprint: "蓝图",
          aura: "光晕",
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

test("media backdrops load responsive assets and preserve content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#backgrounds");

  const stage = page.locator(".demo-media-backdrop-stage");
  const control = page.getByRole("group", { name: "展示背景" });
  for (const preset of mediaPresets) {
    await control
      .getByRole("button", {
        name: {
          "orbital-field": "轨道场",
          "monolith-field": "单形体",
          "signal-lattice": "信号栅格",
          "optical-fog": "光学雾",
        }[preset],
      })
      .click();
    const image = stage.locator("img");
    await expect(image).toHaveAttribute("src", new RegExp(`${preset}-dark-desktop`));
    await expect
      .poll(() => image.evaluate((node) => node.complete && node.naturalWidth > 0))
      .toBe(true);
    await expect(
      stage.getByRole("heading", { name: "精度，不在表面喧哗" }),
    ).toBeVisible();
    await expect(stage.locator("source")).toHaveCount(4);
  }

  await expect(page.locator(".demo-surface-gallery .mf-surface")).toHaveCount(3);
  await expect(page.locator(".demo-component-backdrop")).toHaveCount(2);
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
  await expect(
    section.getByRole("heading", { name: "精度，不在表面喧哗" }),
  ).toBeVisible();

  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});
