import { expect, test, type Page } from "@playwright/test";

async function findControlRowMismatches(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const selector = [
      "button",
      "input:not([type=file])",
      "textarea",
      "select",
      "[role=group]",
      "[role=tablist]",
      ".mf-button",
      ".mf-icon-button",
      ".mf-segmented",
      ".mf-input",
      ".mf-select__trigger",
      ".mf-combobox__trigger",
      ".mf-tree-select__trigger",
      ".mf-people-picker__trigger",
      ".mf-datepicker__trigger",
      ".mf-input-group",
      ".mf-number",
      ".mf-search",
      ".mf-tabs__list",
      ".mf-pagination",
      ".mf-switch",
      ".mf-upload",
      ".mf-command-trigger",
    ].join(",");
    const mismatches: Array<{ parent: string; first: string; second: string }> = [];

    for (const parent of document.querySelectorAll("*")) {
      const style = getComputedStyle(parent);
      const isRowFlex = style.display === "flex" && style.flexDirection === "row";
      const isGrid = style.display.includes("grid");
      if ((!isRowFlex && !isGrid) || style.visibility === "hidden") continue;
      const parentRect = parent.getBoundingClientRect();
      if (parentRect.width < 80 || parentRect.height < 20) continue;

      const controls = [...parent.children]
        .map((child) => {
          const nested = [...child.querySelectorAll(selector)];
          const candidates = child.matches(selector)
            ? [child]
            : child.matches(".mf-field, .mf-agent-input__parameter")
              ? nested.filter(
                  (candidate) =>
                    !nested.some(
                      (other) => other !== candidate && other.contains(candidate),
                    ),
                )
              : [];
          return candidates.find((candidate) => {
            const candidateStyle = getComputedStyle(candidate);
            const rect = candidate.getBoundingClientRect();
            return (
              candidate.matches(selector) &&
              candidateStyle.display !== "none" &&
              candidateStyle.visibility !== "hidden" &&
              rect.width >= 18 &&
              rect.height >= 20
            );
          });
        })
        .filter((control): control is Element => Boolean(control));

      for (let first = 0; first < controls.length; first += 1) {
        for (let second = first + 1; second < controls.length; second += 1) {
          const firstRect = controls[first].getBoundingClientRect();
          const secondRect = controls[second].getBoundingClientRect();
          const overlap =
            Math.min(firstRect.bottom, secondRect.bottom) -
            Math.max(firstRect.top, secondRect.top);
          if (overlap < Math.min(firstRect.height, secondRect.height) * 0.6) {
            continue;
          }
          if (Math.abs(firstRect.height - secondRect.height) >= 1) {
            mismatches.push({
              parent: String(parent.className),
              first: `${String(controls[first].className)} ${firstRect.height}`,
              second: `${String(controls[second].className)} ${secondRect.height}`,
            });
          }
        }
      }
    }

    return mismatches;
  });
}

async function setDocsPreferences(
  page: Page,
  theme: "dark" | "light",
  density: "comfortable" | "compact",
) {
  const themeButton = page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: theme === "light" ? "浅色" : "深色" });
  if ((await themeButton.getAttribute("aria-pressed")) !== "true") {
    await themeButton.click();
  }

  const densityButton = page
    .getByRole("group", { name: "界面密度" })
    .getByRole("button", { name: density === "compact" ? "紧凑" : "舒适" });
  if ((await densityButton.getAttribute("aria-pressed")) !== "true") {
    await densityButton.click();
  }

  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-theme",
    theme,
  );
  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-density",
    density,
  );
}

async function expectAgentComposerSelectGeometry(page: Page, sectionSelector: string) {
  const section = page.locator(sectionSelector);
  await expect(section).toBeVisible();

  const records = await section
    .locator(".mf-agent-input__select")
    .evaluateAll((triggers) =>
      triggers.map((trigger) => {
        const text = trigger.querySelector(":scope > span:first-child");
        const icon = trigger.querySelector(":scope > .mf-select__icon");
        if (!(text instanceof HTMLElement) || !(icon instanceof HTMLElement)) {
          throw new Error("Agent select must render a value and icon");
        }

        const triggerRect = trigger.getBoundingClientRect();
        const textRect = text.getBoundingClientRect();
        const iconRect = icon.getBoundingClientRect();
        const triggerStyle = getComputedStyle(trigger);
        const textStyle = getComputedStyle(text);
        const iconStyle = getComputedStyle(icon);
        const contentWidth =
          textRect.width +
          Number.parseFloat(triggerStyle.paddingLeft) +
          Number.parseFloat(triggerStyle.paddingRight) +
          Number.parseFloat(triggerStyle.borderLeftWidth) +
          Number.parseFloat(triggerStyle.borderRightWidth);

        return {
          label: text.textContent?.trim() ?? "",
          width: triggerRect.width,
          contentWidth,
          height: triggerRect.height,
          textCenterDelta: Math.abs(
            (textRect.top + textRect.bottom - triggerRect.top - triggerRect.bottom) / 2,
          ),
          iconCenterDelta: Math.abs(
            (iconRect.top + iconRect.bottom - triggerRect.top - triggerRect.bottom) / 2,
          ),
          iconPosition: iconStyle.position,
          justifyContent: triggerStyle.justifyContent,
          overflow: textStyle.overflow,
          textOverflow: textStyle.textOverflow,
          whiteSpace: textStyle.whiteSpace,
        };
      }),
    );

  expect(records.map(({ label }) => label)).toEqual(["GPT-5", "智能体", "平衡"]);
  expect(new Set(records.map(({ width }) => Math.round(width))).size).toBe(3);
  expect(new Set(records.map(({ height }) => Math.round(height))).size).toBe(1);

  for (const record of records) {
    expect(
      Math.abs(record.width - record.contentWidth),
      `${record.label} should use its value width`,
    ).toBeLessThanOrEqual(1);
    expect(record.iconPosition, `${record.label} icon position`).toBe("absolute");
    expect(["flex-start", "flow-start"], `${record.label} trigger alignment`).toContain(
      record.justifyContent,
    );
    expect(record.overflow, `${record.label} text overflow`).toBe("hidden");
    expect(record.textOverflow, `${record.label} text ellipsis`).toBe("ellipsis");
    expect(record.whiteSpace, `${record.label} text wrapping`).toBe("nowrap");
    expect(record.textCenterDelta, `${record.label} text center`).toBeLessThanOrEqual(1);
    expect(record.iconCenterDelta, `${record.label} icon center`).toBeLessThanOrEqual(1);
  }

  const controlHeights = await section
    .locator(".mf-agent-input__select, .mf-agent-input__tool, .mf-agent-input__send")
    .evaluateAll((controls) =>
      controls
        .filter((control) => {
          const style = getComputedStyle(control);
          return style.display !== "none" && style.visibility !== "hidden";
        })
        .map((control) => control.getBoundingClientRect().height),
    );
  expect(controlHeights.length).toBeGreaterThanOrEqual(5);
  expect(new Set(controlHeights.map((height) => Math.round(height))).size).toBe(1);
}

test("design-system control geometry survives theme and density switches", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Geometry contract runs on Chromium");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/");
  await expect(page.locator(".demo-header__actions")).toBeVisible();

  await expect(findControlRowMismatches(page)).resolves.toEqual([]);
  const sidebarSearchRadius = await page
    .locator(".demo-search .mf-search__input")
    .evaluate((search) => getComputedStyle(search).borderTopLeftRadius);
  expect(sidebarSearchRadius).toBe("0px");
  const headerGeometry = await page
    .locator(".demo-header__actions > .mf-segmented")
    .evaluateAll((controls) =>
      controls.map((control) => ({
        outer: control.getBoundingClientRect().height,
        items: [...control.querySelectorAll(".mf-segmented__item")].map(
          (item) => item.getBoundingClientRect().height,
        ),
      })),
    );
  expect(new Set(headerGeometry.map(({ outer }) => outer)).size).toBe(1);
  expect(headerGeometry.every(({ items }) => items.length > 0)).toBe(true);
  expect(new Set(headerGeometry.flatMap(({ items }) => items)).size).toBe(1);
  const headerControlHeights = await page
    .locator(
      ".demo-header__actions > .mf-segmented, .demo-header__actions > .mf-select__trigger",
    )
    .evaluateAll((controls) =>
      controls.map((control) => control.getBoundingClientRect().height),
    );
  expect(new Set(headerControlHeights.map((height) => Math.round(height))).size).toBe(1);

  await page
    .getByRole("group", { name: "组件密度" })
    .getByRole("button", { name: "紧凑" })
    .click();
  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(findControlRowMismatches(page)).resolves.toEqual([]);

  await page.setViewportSize({ width: 360, height: 800 });
  await expect(findControlRowMismatches(page)).resolves.toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("semantic scales preserve content hierarchy across densities", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Scale contract runs on Chromium");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#actions");
  await expect(page.locator("#actions")).toBeVisible();

  const readMetrics = () =>
    page.evaluate(() => {
      const root = document.querySelector(".mf-root");
      if (!(root instanceof HTMLElement)) {
        throw new Error("Scale root missing");
      }
      let fixture = root.querySelector("[data-scale-fixture]");
      if (!(fixture instanceof HTMLElement)) {
        fixture = document.createElement("div");
        fixture.className = "mf-root";
        fixture.dataset.scaleFixture = "true";
        fixture.innerHTML = `
          <div class="mf-card">
            <div class="mf-card__header">
              <div>
                <h3 class="mf-card__title">Scale fixture</h3>
                <p class="mf-card__description">Required risk explanation.</p>
              </div>
            </div>
            <div class="mf-card__content">Fixture content</div>
          </div>
        `;
        fixture.dataset.mfTheme = root.dataset.mfTheme ?? "dark";
        fixture.dataset.mfDensity = root.dataset.mfDensity ?? "comfortable";
        document.body.append(fixture);
      }
      fixture.dataset.mfTheme = root.dataset.mfTheme ?? "dark";
      fixture.dataset.mfDensity = root.dataset.mfDensity ?? "comfortable";
      const card = fixture.querySelector(".mf-card");
      if (!(card instanceof HTMLElement)) throw new Error("Scale card missing");
      const content = card.querySelector(".mf-card__content");
      const description = card.querySelector(".mf-card__description");
      if (!(content instanceof HTMLElement) || !(description instanceof HTMLElement)) {
        throw new Error("Card scale slots missing");
      }
      const rootStyle = getComputedStyle(fixture);
      const contentStyle = getComputedStyle(content);
      const descriptionStyle = getComputedStyle(description);
      return {
        inline: Number.parseFloat(rootStyle.getPropertyValue("--mf-gap-inline")),
        compound: Number.parseFloat(rootStyle.getPropertyValue("--mf-gap-compound")),
        group: Number.parseFloat(rootStyle.getPropertyValue("--mf-gap-group")),
        block: Number.parseFloat(rootStyle.getPropertyValue("--mf-gap-block")),
        panel: Number.parseFloat(rootStyle.getPropertyValue("--mf-panel-inset")),
        section: Number.parseFloat(rootStyle.getPropertyValue("--mf-section-gap")),
        page: Number.parseFloat(rootStyle.getPropertyValue("--mf-page-gap")),
        panelPadding: Number.parseFloat(contentStyle.paddingLeft),
        headerToContent: Number.parseFloat(contentStyle.paddingTop),
        titleToDescription: Number.parseFloat(descriptionStyle.marginTop),
      };
    });

  const comfortable = await readMetrics();
  expect(comfortable).toMatchObject({
    inline: 4,
    compound: 8,
    group: 12,
    block: 16,
    panel: 24,
    section: 32,
    page: 48,
    panelPadding: 24,
    headerToContent: 16,
    titleToDescription: 8,
  });
  expect(comfortable.panelPadding).toBeGreaterThan(comfortable.headerToContent);
  expect(comfortable.headerToContent).toBeGreaterThan(comfortable.group);

  await page
    .getByRole("group", { name: "组件密度" })
    .getByRole("button", { name: "紧凑" })
    .click();

  const compact = await readMetrics();
  expect(compact).toMatchObject({
    inline: 4,
    compound: 8,
    group: 8,
    block: 12,
    panel: 20,
    section: 24,
    page: 32,
    panelPadding: 20,
    headerToContent: 12,
    titleToDescription: 8,
  });
  expect(compact.panelPadding).toBeGreaterThan(compact.headerToContent);
  expect(compact.headerToContent).toBeGreaterThan(compact.group);
});

test("text roles meet AA contrast on the brightest surface", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Color contrast contract runs on Chromium");
  await page.goto("/");

  for (const theme of ["dark", "light"] as const) {
    const contrasts = await page.evaluate((currentTheme) => {
      const parse = (value: string) => {
        const match = value.match(/rgba?\(([^)]+)\)/);
        if (!match) throw new Error(`Unsupported color: ${value}`);
        const channels = match[1].split(/[,\s/]+/).map(Number);
        return {
          r: channels[0],
          g: channels[1],
          b: channels[2],
          a: channels[3] ?? 1,
        };
      };
      const composite = (
        foreground: ReturnType<typeof parse>,
        background: ReturnType<typeof parse>,
      ) => ({
        r: foreground.r * foreground.a + background.r * (1 - foreground.a),
        g: foreground.g * foreground.a + background.g * (1 - foreground.a),
        b: foreground.b * foreground.a + background.b * (1 - foreground.a),
        a: 1,
      });
      const luminance = ({ r, g, b }: { r: number; g: number; b: number }) => {
        const convert = (channel: number) => {
          const normalized = channel / 255;
          return normalized <= 0.03928
            ? normalized / 12.92
            : ((normalized + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * convert(r) + 0.7152 * convert(g) + 0.0722 * convert(b);
      };
      const contrast = (
        foreground: ReturnType<typeof parse>,
        background: ReturnType<typeof parse>,
      ) => {
        const fg = luminance(composite(foreground, background));
        const bg = luminance(background);
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      };

      const probe = document.createElement("div");
      probe.className = "mf-root";
      probe.dataset.mfTheme = currentTheme;
      probe.dataset.mfDensity = "comfortable";
      probe.style.backgroundColor = "var(--mf-surface-4)";
      probe.innerHTML = `
        <span class="mf-text--default" style="color: var(--mf-text)">Default</span>
        <span class="mf-text--muted" style="color: var(--mf-text-muted)">Muted</span>
        <span class="mf-text--subtle" style="color: var(--mf-text-subtle)">Subtle</span>
      `;
      document.body.append(probe);
      const background = parse(getComputedStyle(probe).backgroundColor);
      const values = ["default", "muted", "subtle"].map((name) => {
        const element = probe.querySelector(`.mf-text--${name}`);
        if (!(element instanceof HTMLElement)) {
          throw new Error(`Missing ${name} text probe`);
        }
        return {
          name,
          ratio: contrast(parse(getComputedStyle(element).color), background),
        };
      });
      probe.remove();
      return values;
    }, theme);

    for (const { name, ratio } of contrasts) {
      expect(ratio, `${theme} ${name} contrast`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("brand color schemes update semantic accent tokens", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Brand palette checks run on Chromium");
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#theme");

  const root = page.locator(".mf-root").first();
  const palette = page.getByRole("combobox", { name: "配色方案" }).first();
  const schemes = [
    ["cobalt", "Cobalt 蓝", "#4d7cff"],
    ["jade", "Jade 绿", "#2ecfab"],
    ["magenta", "Magenta 洋红", "#f05b9d"],
    ["olive", "Olive 橄榄", "#b8cf4a"],
    ["ember", "Ember 橙", "#ff5500"],
  ] as const;

  for (const [scheme, label, expected] of schemes) {
    await palette.click();
    await page.getByRole("option", { name: label }).click();
    await expect(root).toHaveAttribute("data-mf-color-scheme", scheme);
    expect(
      await root.evaluate((element) =>
        getComputedStyle(element).getPropertyValue("--mf-brand").trim(),
      ),
    ).toBe(expected);
  }

  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  expect(
    await root.evaluate((element) =>
      getComputedStyle(element).getPropertyValue("--mf-brand").trim(),
    ),
  ).toBe("#ff5500");
  expect(
    await root.evaluate((element) =>
      getComputedStyle(element).getPropertyValue("--mf-button").trim(),
    ),
  ).toBe("#c23b00");
  expect(
    await root.evaluate((element) =>
      getComputedStyle(element).getPropertyValue("--mf-button-text").trim(),
    ),
  ).toBe("#ffffff");

  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("PeoplePicker keeps form geometry and switches to mobile navigation", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "PeoplePicker geometry runs on Chromium");
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#component/PeoplePicker");

  const trigger = page.getByRole("button", { name: /选择任务负责人/ }).first();
  await expect(trigger).toBeVisible();
  const desktopGeometry = await trigger.evaluate((element) => {
    const root = element.closest(".mf-root");
    const triggerRect = element.getBoundingClientRect();
    const expectedHeight = root
      ? Number.parseFloat(getComputedStyle(root).getPropertyValue("--mf-control-height"))
      : triggerRect.height;
    return {
      height: triggerRect.height,
      expectedHeight,
      pageOverflow:
        document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  expect(
    Math.abs(desktopGeometry.height - desktopGeometry.expectedHeight),
  ).toBeLessThanOrEqual(1);
  expect(desktopGeometry.pageOverflow).toBe(false);

  await trigger.click();
  const desktopPanel = page.locator(".mf-people-picker__popover");
  await expect(desktopPanel).toBeVisible();
  await expect(desktopPanel.getByRole("tree", { name: "组织" })).toBeVisible();
  await expect(desktopPanel.getByRole("option", { name: /乔安/ }).first()).toBeVisible();
  await desktopPanel.getByRole("option", { name: /乔安/ }).first().click();
  await expect(desktopPanel).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileTrigger = page.getByRole("button", { name: /选择任务负责人/ }).first();
  await mobileTrigger.click();
  const drawer = page.locator(".mf-people-picker__drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer.getByText("产品与设计", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("Agent Composer select triggers size to their visible values", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Agent Composer geometry runs on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });

  const scenarios = [
    {
      theme: "dark" as const,
      density: "comfortable" as const,
      viewport: { width: 1200, height: 900 },
    },
    {
      theme: "light" as const,
      density: "compact" as const,
      viewport: { width: 1200, height: 900 },
    },
    {
      theme: "light" as const,
      density: "compact" as const,
      viewport: { width: 390, height: 844 },
    },
  ];

  await page.goto("/#agent-input");

  for (const scenario of scenarios) {
    await page.setViewportSize(scenario.viewport);
    await setDocsPreferences(page, scenario.theme, scenario.density);

    for (const route of ["/#agent-input", "/#backgrounds"]) {
      await page.evaluate((hash) => {
        window.location.hash = hash;
      }, route.slice(1));
      await expect(page).toHaveURL(new RegExp(`${route}$`));
      await expectAgentComposerSelectGeometry(page, route.slice(1));
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth > document.documentElement.clientWidth,
        ),
        `${route} should not overflow at ${scenario.viewport.width}px`,
      ).toBe(false);
    }
  }
});

test("AI creation input keeps composite settings usable across themes and widths", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "AI creation geometry runs on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#creation-input");

  const input = page.locator("#creation-input .mf-creation-input");
  await expect(input).toBeVisible();
  await expect(input.locator(".mf-creation-input__mode-icon")).toHaveCount(0);
  const toolbarHeights = await input
    .locator(
      ".mf-creation-input__select, .mf-creation-input__trigger, .mf-creation-input__send",
    )
    .evaluateAll((controls) =>
      controls.map((control) => control.getBoundingClientRect().height),
    );
  expect(toolbarHeights.length).toBeGreaterThanOrEqual(6);
  expect(new Set(toolbarHeights.map((height) => Math.round(height))).size).toBe(1);

  await page.getByRole("button", { name: /16:9 · 2K/ }).click();
  await expect(page.getByRole("radiogroup", { name: "画面比例" })).toBeVisible();
  await page.getByRole("radio", { name: "1:1" }).click();
  const fourK = page.getByRole("button", { name: "4K" });
  await fourK.click();
  await expect(page.getByLabel("宽度")).toHaveValue("4096");
  await expect(page.getByLabel("高度")).toHaveValue("4096");
  await page.keyboard.press("Escape");

  const prompt = page.getByLabel("创作提示词");
  await prompt.fill("@银");
  await page.getByRole("option", { name: /银色探索者/ }).click();
  await expect(prompt).toHaveValue("@银色探索者");

  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-theme",
    "light",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("Bot Avatars use Mono Flat silhouettes with inverse theme colors", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Canvas material checks run on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#motion-effects");

  const avatars = page.locator(
    ".demo-bot-grid .mf-bot-avatar-shell__material[data-mf-bot-material='mono-flat']",
  );
  await expect(avatars).toHaveCount(8);
  await expect(avatars.first()).toBeVisible();
  await page.locator(".demo-bot-grid").scrollIntoViewIfNeeded();
  await expect(
    page.locator(
      ".demo-bot-grid .mf-bot-avatar-shell__material[data-mf-bot-material-ready='true']",
    ),
  ).toHaveCount(8);

  const readMaterial = () =>
    avatars.evaluateAll((canvases) =>
      canvases.map((canvas) => {
        const style = getComputedStyle(canvas);
        return {
          material: canvas.getAttribute("data-mf-bot-material"),
          width: canvas.getBoundingClientRect().width,
          filter: style.filter,
          shadow: style.boxShadow,
        };
      }),
    );

  const darkMaterial = await readMaterial();
  expect(new Set(darkMaterial.map(({ material }) => material))).toEqual(
    new Set(["mono-flat"]),
  );
  expect(darkMaterial.every(({ width }) => width >= 64)).toBe(true);
  expect(darkMaterial.every(({ filter }) => filter === "none")).toBe(true);
  expect(darkMaterial.every(({ shadow }) => shadow === "none")).toBe(true);

  const readPixels = (canvas: HTMLCanvasElement) => {
    if (!(canvas instanceof HTMLCanvasElement)) return 0;
    const context = canvas.getContext("2d");
    if (!context) {
      return { painted: 0, chromatic: 0, bright: 0, dark: 0 };
    }
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = 0;
    let chromatic = 0;
    let bright = 0;
    let dark = 0;
    for (let index = 0; index < data.length; index += 4) {
      const red = data[index] ?? 0;
      const green = data[index + 1] ?? 0;
      const blue = data[index + 2] ?? 0;
      const alpha = data[index + 3] ?? 0;
      if (!alpha) continue;
      painted += 1;
      if (Math.max(red, green, blue) - Math.min(red, green, blue) > 9) {
        chromatic += 1;
      }
      const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
      if (luminance > 185) bright += 1;
      if (luminance < 52) dark += 1;
    }
    return { painted, chromatic, bright, dark };
  };
  const darkPixels = await avatars.first().evaluate(readPixels);
  expect(darkPixels.painted).toBeGreaterThan(1000);
  expect(darkPixels.chromatic).toBe(0);
  expect(darkPixels.bright).toBeGreaterThan(100);
  expect(darkPixels.dark).toBeGreaterThan(50);
  expect(darkPixels.bright).toBeGreaterThan(darkPixels.dark);

  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-theme",
    "light",
  );
  const lightMaterial = await readMaterial();
  expect(lightMaterial.map(({ material }) => material)).toEqual(
    darkMaterial.map(({ material }) => material),
  );
  const lightPixels = await avatars.first().evaluate(readPixels);
  expect(lightPixels.chromatic).toBe(0);
  expect(lightPixels.bright).toBeGreaterThan(50);
  expect(lightPixels.dark).toBeGreaterThan(100);
  expect(lightPixels.dark).toBeGreaterThan(lightPixels.bright);
});

test("Mono Flat Bot Avatars keep their motion loop", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Canvas motion checks run on Chromium");
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#motion-effects");

  const avatar = page
    .locator(
      ".demo-bot-grid .mf-bot-avatar-shell__material[data-mf-bot-material='mono-flat']",
    )
    .first();
  await expect(avatar).toBeVisible();
  await page.locator(".demo-bot-grid").scrollIntoViewIfNeeded();
  await page.waitForTimeout(120);
  const firstFrame = await avatar.evaluate((canvas) =>
    canvas instanceof HTMLCanvasElement ? canvas.toDataURL() : "",
  );
  await page.waitForTimeout(350);
  const secondFrame = await avatar.evaluate((canvas) =>
    canvas instanceof HTMLCanvasElement ? canvas.toDataURL() : "",
  );
  expect(secondFrame).not.toBe(firstFrame);
});

test("Card owns its radius, shadow and backdrop treatment", async ({ page }) => {
  await page.goto("/#component/Card");
  const card = page.locator(".demo-doc-preview .mf-card").first();
  await expect(card).toBeVisible();
  const styles = await card.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      radius: computed.borderTopLeftRadius,
      shadow: computed.boxShadow,
      backdrop: computed.backdropFilter,
    };
  });
  expect(styles.radius).toBe("18px");
  expect(styles.shadow).toBe("none");
  expect(styles.backdrop).toBe("none");
});

test("typography and icon standards expose stable computed values", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Typography metrics run on Chromium");
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#component/Prose");

  const prose = page.locator(".demo-doc-preview .mf-prose");
  await expect(prose).toBeVisible();
  const proseStyles = await prose.evaluate((element) => {
    const style = getComputedStyle(element);
    const heading = getComputedStyle(element.querySelector("h2") ?? element);
    return {
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      maxWidth: style.maxWidth,
      letterSpacing: heading.letterSpacing,
    };
  });
  expect(proseStyles.fontSize).toBe("14px");
  expect(proseStyles.lineHeight).toBe("23.8px");
  expect(["normal", "0px"]).toContain(proseStyles.letterSpacing);
  expect(proseStyles.maxWidth).not.toBe("none");

  await page.goto("/#component/Icon");
  const icons = page.locator(".demo-doc-preview .mf-icon");
  await expect(icons).toHaveCount(2);
  const iconMetrics = await icons.evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        hidden: element.getAttribute("aria-hidden"),
      };
    }),
  );
  expect(iconMetrics[0]).toMatchObject({ width: 16, height: 16 });
  expect(iconMetrics[1]).toMatchObject({
    width: 16,
    height: 16,
    hidden: "true",
  });
});

test("AI clarification, approval and plan panels expose explicit decisions", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "AI interaction checks run on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#agent-conversation");

  const grid = page.locator(".demo-ai-interaction-grid");
  await expect(grid).toBeVisible();
  await expect(grid.locator(":scope > section")).toHaveCount(3);

  const clarification = page.locator(".mf-clarification-prompt");
  await clarification.getByRole("radio", { name: /安全优先/ }).click();
  await expect(clarification.getByRole("radio", { name: /安全优先/ })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await clarification.getByRole("button", { name: "继续" }).click();

  const approval = page.locator(".mf-approval-request");
  await expect(approval.getByRole("button", { name: "批准" })).toBeVisible();
  await expect(approval.getByRole("button", { name: "拒绝" })).toBeVisible();

  const plan = page.locator(".mf-plan-review");
  await expect(plan.getByText("执行回归验证")).toBeVisible();
  await expect(plan.getByRole("button", { name: "批准计划" })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("AI model and context controls stay usable across themes and widths", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "AI context controls run on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#agent-conversation");

  const side = page.locator(".demo-agent-conversation__side");
  await expect(side).toBeVisible();

  const trigger = side.getByRole("button", { name: "模型: GPT-5" });
  await trigger.click();
  const models = page.getByRole("listbox", { name: "可选模型" });
  await expect(models).toBeVisible();
  await models.getByRole("option", { name: /本地模型/ }).click();
  await expect(side.getByRole("button", { name: "模型: 本地模型" })).toBeVisible();

  const meter = side.getByRole("meter", { name: "上下文使用量" });
  await expect(meter).toHaveAttribute("aria-valuenow", "72000");
  await expect(meter).toHaveAttribute("aria-valuemax", "128000");

  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-theme",
    "light",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("AI page recipes keep their page composition across tabs and widths", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "AI recipe checks run on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#ai-recipes");

  const recipes = page.locator(".demo-ai-recipes");
  await expect(recipes).toBeVisible();
  const tabs = recipes.getByRole("tablist", { name: "AI 页面配方" });
  await expect(tabs.getByRole("tab")).toHaveCount(4);

  await expect(recipes.locator(".demo-recipe-chat")).toBeVisible();
  await expect(recipes.locator(".demo-recipe-chat__thread")).toContainText(
    "建议先调整检索工具超时与重试",
  );
  await expect(
    recipes.locator(".demo-recipe-chat__context").getByRole("meter"),
  ).toBeVisible();

  await recipes.getByRole("tab", { name: "任务控制台" }).click();
  await expect(recipes.locator(".demo-recipe-task")).toBeVisible();
  const planReview = recipes.locator(".demo-recipe-task .mf-plan-review");
  await expect(planReview).toBeVisible();
  await expect(planReview).toHaveAttribute("aria-label", "修复计划");
  await expect(recipes.locator(".demo-recipe-task .mf-timeline")).toHaveAttribute(
    "aria-label",
    "任务活动",
  );

  await recipes.getByRole("tab", { name: "创作工作室" }).click();
  await expect(recipes.locator(".demo-recipe-creation")).toBeVisible();
  await expect(recipes.getByLabel("创作提示词")).toBeVisible();
  await expect(recipes.locator(".mf-media-grid__item")).toHaveCount(2);

  await recipes.getByRole("tab", { name: "评测 Harness" }).click();
  const harness = recipes.locator(".demo-recipe-harness");
  await expect(harness).toBeVisible();
  await expect(harness.locator(".mf-run-overview")).toBeVisible();
  await expect(harness.locator(".mf-trace-viewer")).toBeVisible();
  await expect(harness.locator(".mf-evaluation-summary")).toBeVisible();
  await harness.getByRole("tab", { name: "Cases" }).click();
  await expect(harness.locator(".mf-data-grid")).toBeVisible();

  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-theme",
    "light",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await recipes.getByRole("tab", { name: "评测 Harness" }).click();
  await expect(recipes.locator(".demo-recipe-harness")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("TraceViewer uses a two-level flow on mobile", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "TraceViewer checks run on Chromium");
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#component/TraceViewer");

  const viewer = page.locator(".mf-trace-viewer").first();
  await expect(viewer).toBeVisible();
  await expect(viewer.getByRole("heading", { name: "检索失败运行" })).toBeVisible();
  await expect(viewer.getByRole("tab", { name: "事件" })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(viewer.getByRole("button", { name: "返回跨度列表" })).toBeVisible();
  await viewer.getByRole("button", { name: "返回跨度列表" }).click();
  await expect(viewer.getByRole("tree")).toBeVisible();
  await viewer.getByRole("treeitem", { name: /检索失败运行/ }).click();
  await expect(viewer.getByRole("heading", { name: "检索失败运行" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("SaaS page recipes cover dashboard, settings, team, data detail and empty states", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "SaaS recipe checks run on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#saas-recipes");

  const recipes = page.locator(".demo-saas-recipes");
  await expect(recipes).toBeVisible();
  const tabs = recipes.getByRole("tablist", { name: "SaaS 页面配方" });
  await expect(tabs.getByRole("tab")).toHaveCount(5);

  const dashboard = recipes.locator(".demo-saas-dashboard");
  await expect(dashboard).toBeVisible();
  await expect(dashboard.locator(".demo-saas-metric")).toHaveCount(4);
  await expect(dashboard.getByRole("table", { name: "最近运行" })).toBeVisible();

  await recipes.getByRole("tab", { name: "设置" }).click();
  const settings = recipes.locator(".demo-saas-settings");
  await expect(settings).toBeVisible();
  const workspaceName = settings.getByLabel("工作区名称");
  await workspaceName.fill("");
  await settings.getByRole("button", { name: "保存设置" }).click();
  await expect(settings.getByRole("alert")).toHaveText("请输入至少 2 个字符");
  await workspaceName.fill("Northstar Labs");
  await settings.getByRole("button", { name: "保存设置" }).click();
  await expect(recipes.getByText("已保存")).toBeVisible();

  await recipes.getByRole("tab", { name: "团队" }).click();
  await expect(recipes.locator(".demo-saas-team .mf-data-grid")).toBeVisible();
  await expect(recipes.getByText("maya@northstar.dev")).toBeVisible();

  await recipes.getByRole("tab", { name: "列表与详情" }).click();
  const resource = recipes.locator(".demo-saas-resource");
  await expect(resource).toBeVisible();
  await resource.getByRole("row", { name: "查看项目 计费事件管道" }).click();
  await expect(resource.getByLabel("项目详情")).toContainText("计费事件管道");

  await recipes.getByRole("tab", { name: "空工作区" }).click();
  await expect(recipes.getByRole("heading", { name: "还没有项目" })).toBeVisible();
  await expect(recipes.getByText("AI 客服工作台")).toBeVisible();

  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-theme",
    "light",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await recipes.getByRole("tab", { name: "仪表盘" }).click();
  await expect(dashboard).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("DataGrid supports server-controlled state and keyboard grid navigation", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "DataGrid keyboard checks run on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#data-grid");

  const section = page.locator("#data-grid");
  const grid = section.getByRole("grid", { name: "智能体运行记录" });
  await expect(grid).toBeVisible();
  await expect(grid).toHaveAttribute("aria-rowcount", /^\d+$/);
  const initialRowCount = Number(await grid.getAttribute("aria-rowcount"));
  expect(initialRowCount).toBeGreaterThan(7);

  const search = section.getByRole("searchbox", {
    name: "搜索任务、负责人或状态",
  });
  await search.fill("设计");
  await expect(grid).toHaveAttribute("aria-rowcount", "4");
  await expect(section.getByText("提示词评估")).toBeVisible();

  await search.fill("");
  const firstPageFirstCell = grid.getByRole("gridcell").nth(1);
  await expect(firstPageFirstCell).toContainText("策略复核");
  await section.getByRole("button", { name: "下一页" }).click();
  await expect(grid.getByRole("gridcell").nth(1)).not.toContainText("策略复核");

  const firstDataCell = grid.getByRole("gridcell").nth(1);
  await firstDataCell.focus();
  await page.keyboard.press("End");
  expect(
    await page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      return {
        row: active?.getAttribute("data-grid-row"),
        column: active?.getAttribute("data-grid-column"),
      };
    }),
  ).toEqual({ row: "0", column: "5" });

  await page.keyboard.press("ArrowDown");
  expect(
    await page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      return {
        row: active?.getAttribute("data-grid-row"),
        column: active?.getAttribute("data-grid-column"),
      };
    }),
  ).toEqual({ row: "1", column: "5" });

  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("SavedViews restore DataGrid grouping and server state snapshots", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Saved DataGrid views run on Chromium");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#data-grid");

  const section = page.locator("#data-grid");
  const savedViews = section.locator(".mf-saved-views");
  await expect(savedViews).toBeVisible();
  await savedViews.getByRole("button", { name: /按负责人分组/ }).click();

  const groupToggle = section.getByRole("button", { name: "展开分组 平台团队" });
  await expect(groupToggle).toBeVisible();
  await groupToggle.click();
  await expect(section.getByText("策略复核")).toBeVisible();
  await expect(section.getByRole("button", { name: "收起分组 平台团队" })).toBeVisible();

  await savedViews.getByRole("button", { name: /失败运行/ }).click();
  await expect(
    section.getByRole("searchbox", { name: "搜索任务、负责人或状态" }),
  ).toHaveValue("失败");
  await expect(section.getByRole("button", { name: /展开分组/ })).toHaveCount(0);
});
