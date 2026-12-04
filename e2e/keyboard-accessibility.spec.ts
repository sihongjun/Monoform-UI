import { expect, test } from "@playwright/test";

test.describe("keyboard and screen-reader semantics", () => {
  test("skip link targets the main landmark", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Focus audits run on Chromium");
    await page.goto("/");

    const skipLink = page.getByRole("link", { name: "跳到主要内容" }).first();
    await page.keyboard.press("Tab");
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => document.activeElement?.tagName.toLowerCase())).toBe(
      "main",
    );
  });

  test("command palette keeps combobox focus and restores the trigger", async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium",
      "Command palette focus audit runs on desktop Chromium",
    );
    await page.goto("/#patterns");

    const trigger = page.locator(".demo-mini-header .mf-command-trigger");
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const search = page.getByRole("combobox", {
      name: "搜索页面或运行命令…",
    });
    await expect(search).toBeFocused();

    const initialActive = await search.getAttribute("aria-activedescendant");
    await page.keyboard.press("ArrowDown");
    await expect(search).toHaveAttribute("aria-activedescendant");
    expect(await search.getAttribute("aria-activedescendant")).not.toBe(initialActive);
    const options = page.getByRole("option");
    await expect(options.first()).toHaveAttribute("tabindex", "-1");

    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });

  test("dialog contains focus and restores the trigger", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Focus audits run on Chromium");
    await page.goto("/#overlays");

    const section = page.locator("#overlays");
    const trigger = section.getByRole("button", { name: "打开对话框" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "创建智能体策略" });
    await expect(dialog).toBeVisible();
    expect(
      await dialog.evaluate((element) => element.contains(document.activeElement)),
    ).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
  });

  test("AI conversation semantics are exposed", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Screen-reader semantics run on Chromium");

    await page.goto("/#component/ChatThread");
    await expect(page.getByRole("log", { name: "对话记录" })).toBeVisible();

    await page.goto("/#component/ReasoningPanel");
    const panel = page.locator(".demo-doc-preview .mf-reasoning-panel");
    await expect(panel.getByRole("region", { name: "分析失败链路" })).toBeVisible();
  });

  test("model selector supports listbox keyboard selection", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Screen-reader semantics run on Chromium");
    await page.goto("/#component/ModelSelector");
    await page.getByRole("button", { name: "模型: GPT-5" }).click();
    await expect(page.getByRole("option", { name: /GPT-5/ })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option", { name: /本地模型/ })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "模型: 本地模型" })).toBeFocused();
  });

  test("clarification radio group supports arrow-key selection", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Screen-reader semantics run on Chromium");
    await page.goto("/#component/ClarificationPrompt");
    const balanced = page.getByRole("radio", { name: /平衡方案/ });
    const quality = page.getByRole("radio", { name: /质量优先/ });
    await balanced.focus();
    await page.keyboard.press("ArrowDown");
    await expect(quality).toBeFocused();
    await expect(quality).toHaveAttribute("aria-checked", "true");
  });
});
