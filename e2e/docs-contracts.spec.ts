import { expect, test } from "@playwright/test";

test("component reference leads with definition and decision guidance", async ({
  page,
}) => {
  await page.goto("/#component/AgentInput");
  await expect(page.getByRole("heading", { name: "AgentInput", level: 1 })).toBeVisible();
  await expect(
    page.getByText(
      "面向智能体任务的结构化输入器，统一文本、模型、参数、附件和提交状态。",
    ),
  ).toBeVisible();
  await expect(page.getByText("完整文档", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "先判断是否应该使用" })).toBeVisible();
  await expect(page.locator(".demo-doc-preview .mf-agent-input")).toBeVisible();

  const decision = await page.locator(".demo-doc-decision").boundingBox();
  const playground = await page.locator(".demo-doc-playground").boundingBox();
  expect(decision?.y).toBeLessThan(playground?.y ?? Number.POSITIVE_INFINITY);
  await page
    .getByRole("navigation", { name: "组件文档章节" })
    .getByRole("button", { name: "契约" })
    .click();
  await expect(page.locator("#contract-details")).toBeInViewport();
});

test("AI component pages expose authored contracts instead of stub metadata", async ({
  page,
}) => {
  for (const name of ["ChatMessage", "ToolCall", "SuggestionList"]) {
    await page.goto(`/#component/${name}`);
    await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
    await expect(page.locator("[data-doc-level=stub]")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "先判断是否应该使用" })).toBeVisible();
  }
});

test("catalog search matches component definitions and usage keywords", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name === "mobile-chromium",
    "The documentation search lives in the desktop sidebar",
  );
  await page.goto("/#catalog");
  await expect(
    page.getByRole("heading", { name: "先理解分类，再选择组件" }),
  ).toBeVisible();
  await page.getByRole("searchbox", { name: "查找组件" }).fill("澄清");
  await expect(page.getByRole("link", { name: "SuggestionList" })).toBeVisible();
  await expect(page.getByRole("link", { name: "SuggestionList" })).toHaveAttribute(
    "href",
    "#component/SuggestionList",
  );
});

test("utility contracts omit UI-only anatomy and keyboard sections", async ({ page }) => {
  await page.goto("/#component/cn");
  await expect(page.getByRole("heading", { name: "cn", level: 1 })).toBeVisible();
  await expect(page.locator("[data-doc-level=stub]")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "先判断是否应该使用" })).toBeVisible();
  await expect(page.locator("#contract-details")).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "组件文档章节" }).getByRole("button", {
      name: "契约",
    }),
  ).toHaveCount(0);
});
