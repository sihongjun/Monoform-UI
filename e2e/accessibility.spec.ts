import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { tierAComponents } from "../apps/docs/src/component-docs/tier-a";

test.describe("WCAG 2.2 AA browser checks", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "Axe gate runs on Chromium");

  for (const theme of ["dark", "light"] as const) {
    test(`${theme} theme has no WCAG A/AA violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      if (theme === "light") {
        await page
          .getByRole("banner")
          .getByRole("group", { name: "外观模式" })
          .getByRole("button", { name: "浅色" })
          .click();
        await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
          "data-mf-theme",
          "light",
        );
      }

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }

  test("component reference page has no WCAG A/AA violations", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#component/DataGrid");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test("dual navigation page passes Axe in both themes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#component/PrimaryNavigation");
    await expect(
      page.getByRole("navigation", { name: "一级导航" }).first(),
    ).toBeVisible();

    for (const theme of ["dark", "light"] as const) {
      if (theme === "light") {
        await page
          .getByRole("group", { name: "预览主题" })
          .getByRole("button", { name: "浅色" })
          .click();
        await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
          "data-mf-theme",
          "light",
        );
      }
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations, theme).toEqual([]);
    }
  });

  test("all brand color schemes pass Axe in light and dark modes", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === "mobile-chromium",
      "The global color-scheme selector lives in the desktop header",
    );
    test.setTimeout(5 * 60_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const schemes = [
      ["Ember 橙", "ember"],
      ["Cobalt 蓝", "cobalt"],
      ["Jade 绿", "jade"],
      ["Magenta 洋红", "magenta"],
      ["Olive 橄榄", "olive"],
    ] as const;

    for (const theme of ["dark", "light"] as const) {
      await page
        .getByRole("banner")
        .getByRole("group", { name: "外观模式" })
        .getByRole("button", { name: theme === "light" ? "浅色" : "深色" })
        .click();

      for (const [label, value] of schemes) {
        const palette = page.getByRole("combobox", { name: "配色方案" }).first();
        await palette.click();
        await page.getByRole("option", { name: label }).click();
        await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
          "data-mf-color-scheme",
          value,
        );

        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(results.violations, `${value}-${theme}`).toEqual([]);
      }
    }
  });

  test("all Tier A component pages pass Axe in both themes", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium",
      "Full documentation audit runs on desktop Chromium",
    );
    test.setTimeout(15 * 60_000);
    for (const theme of ["dark", "light"] as const) {
      for (const name of tierAComponents) {
        await page.goto(`/#component/${name}`);
        if (theme === "light") {
          await page
            .getByRole("group", { name: "预览主题" })
            .getByRole("button", { name: "浅色" })
            .click();
          await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
            "data-mf-theme",
            "light",
          );
        }
        await page.evaluate(() =>
          Promise.all(
            document.getAnimations().map((animation) => {
              const endTime = animation.effect?.getComputedTiming().endTime;
              if (endTime === null || !Number.isFinite(endTime)) {
                return Promise.resolve();
              }
              return animation.finished.catch(() => undefined);
            }),
          ),
        );
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(results.violations, `${name} ${theme}`).toEqual([]);
      }
    }
  });
});
