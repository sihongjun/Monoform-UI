import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("media masonry appends into measured columns and switches layouts", async ({
  page,
  browserName,
}) => {
  test.setTimeout(150_000);
  test.skip(browserName !== "chromium", "Collection geometry runs on Chromium");
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#data-workbench");
  await expect(page.getByRole("heading", { name: "文档集合" })).toBeVisible();

  const grid = page.getByRole("list", { name: "图片媒体集合" });
  await expect(grid).toHaveAttribute("data-layout", "masonry");
  await expect(grid.locator("[data-media-id]")).toHaveCount(3);
  await page.getByRole("button", { name: "加载更多素材" }).click();
  await expect(grid.locator("[data-media-id]")).toHaveCount(5);

  await expect
    .poll(async () =>
      grid.locator(":scope > .mf-media-grid__column").evaluateAll((columns) => {
        const heights = columns.map((column) => column.getBoundingClientRect().height);
        return Math.max(...heights) - Math.min(...heights);
      }),
    )
    .toBeLessThan(260);

  await page
    .getByRole("group", { name: "图片集合排布" })
    .getByRole("button", { name: "标准网格" })
    .click();
  await expect(grid).toHaveAttribute("data-layout", "grid");
});

test("document collection switches between list and card layouts", async ({ page }) => {
  await page.goto("/#data-workbench");
  const documents = page.getByRole("list", { name: "文档集合" });
  await expect(documents).toHaveAttribute("data-layout", "list");
  await expect(page.getByText("运行策略与重试规则.md")).toBeVisible();

  await page
    .getByRole("group", { name: "文档集合排布" })
    .getByRole("button", { name: "卡片" })
    .click();
  await expect(documents).toHaveAttribute("data-layout", "cards");
  await expect(page.getByText("季度运行分析.pdf")).toBeVisible();
});
