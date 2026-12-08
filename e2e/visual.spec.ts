import { expect, test } from "@playwright/test";
import { tierAComponents } from "../apps/docs/src/component-docs/tier-a";

test.describe("visual regression", () => {
  test("catalog overview", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#catalog");
    await page.locator("#catalog").scrollIntoViewIfNeeded();
    await expect(page).toHaveScreenshot("catalog-overview.png", {
      fullPage: false,
    });
  });

  test("component playground", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#component/Button");
    await page.locator(".demo-doc-playground").scrollIntoViewIfNeeded();
    await expect(page).toHaveScreenshot("component-playground.png", {
      fullPage: false,
    });
  });

  test("thinking orb variants", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#motion-effects");
    await page.locator(".demo-thinking-orb-suite").scrollIntoViewIfNeeded();
    await expect(page.locator(".demo-thinking-orb-suite")).toHaveScreenshot(
      "thinking-orb-variants.png",
      {
        fullPage: false,
      },
    );

    await page
      .getByRole("banner")
      .getByRole("group", { name: "外观模式" })
      .getByRole("button", { name: "浅色" })
      .click();
    await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
      "data-mf-theme",
      "light",
    );
    await expect(page.locator(".demo-thinking-orb-suite")).toHaveScreenshot(
      "thinking-orb-variants-light.png",
      {
        fullPage: false,
      },
    );
  });

  for (const component of tierAComponents) {
    test(`${component} component page`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/#component/${component}`);
      await page.locator(".demo-doc-playground").scrollIntoViewIfNeeded();
      await expect(page).toHaveScreenshot(`component-${component.toLowerCase()}.png`, {
        fullPage: false,
      });
    });
  }

  for (const component of [
    "Button",
    "Input",
    "Card",
    "DataGrid",
    "SegmentedControl",
    "StatusToastStack",
  ] as const) {
    test(`${component} light component page`, async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name !== "chromium",
        "Light baselines use desktop Chromium",
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/#component/${component}`);
      await page
        .getByRole("group", { name: "预览主题" })
        .getByRole("button", { name: "浅色" })
        .click();
      await page.locator(".demo-doc-playground").scrollIntoViewIfNeeded();
      await expect(page).toHaveScreenshot(
        `component-${component.toLowerCase()}-light.png`,
        { fullPage: false },
      );
    });
  }

  test("ambient material in the dark theme", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#component/Backdrop");
    const stage = page.locator(".demo-doc-preview .demo-doc-background-preview").first();
    await expect(stage).toHaveScreenshot("background-ambient.png", {
      fullPage: false,
    });
  });

  test("ambient material in the light theme", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#component/Backdrop");
    await page
      .getByRole("group", { name: "预览主题" })
      .getByRole("button", { name: "浅色" })
      .click();
    const stage = page.locator(".demo-doc-preview .demo-doc-background-preview").first();
    await expect(stage).toHaveScreenshot("background-ambient-light.png", {
      fullPage: false,
    });
  });

  test("ambient material on mobile", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#component/Backdrop");
    const stage = page.locator(".demo-doc-preview .demo-doc-background-preview").first();
    await expect(stage).toHaveScreenshot("background-ambient-mobile.png", {
      fullPage: false,
    });
  });

  test("surface presets", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#component/Surface");
    const gallery = page.locator(".demo-doc-playground");
    await gallery.scrollIntoViewIfNeeded();
    await expect(gallery).toHaveScreenshot("surface-presets.png", {
      fullPage: false,
    });
  });

  test("chart component family", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#charts");
    const section = page.locator("#charts");
    await section.scrollIntoViewIfNeeded();
    await expect(section).toHaveScreenshot("chart-family.png", {
      fullPage: false,
    });
  });

  test("dual navigation layout in the dark theme", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.goto("/#component/PrimaryNavigation");
    const preview = page.locator(".demo-doc-preview .demo-doc-dual-nav");
    await expect(preview).toHaveScreenshot("primary-navigation-layout-dark.png", {
      fullPage: false,
    });
  });

  test("dual navigation layout in the light theme", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.goto("/#component/PrimaryNavigation");
    await page
      .getByRole("group", { name: "预览主题" })
      .getByRole("button", { name: "浅色" })
      .click();
    const preview = page.locator(".demo-doc-preview .demo-doc-dual-nav");
    await expect(preview).toHaveScreenshot("primary-navigation-layout-light.png", {
      fullPage: false,
    });
  });

  test("dual navigation layout on mobile", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium", "Baselines use desktop Chromium");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#component/PrimaryNavigation");
    const preview = page.locator(".demo-doc-preview .demo-doc-dual-nav");
    await expect(preview).toHaveScreenshot("primary-navigation-layout-mobile.png", {
      fullPage: false,
    });
  });
});
