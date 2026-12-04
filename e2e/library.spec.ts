import { expect, test } from "@playwright/test";

test("component catalog and navigation anchors are coherent", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Static anchor audit runs once on Chromium");
  await page.goto("/#catalog");
  await expect(
    page.getByRole("heading", { name: "先理解分类，再选择组件" }),
  ).toBeVisible();
  await expect(page.getByText("Stable", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Experimental", { exact: true }).first()).toBeVisible();

  const missingTargets = await page.locator('a[href^="#"]').evaluateAll((links) =>
    links
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => href.length > 1)
      .filter((href) => !href.startsWith("#component/") && !document.querySelector(href)),
  );
  expect(missingTargets).toEqual([]);
});

test("controls sharing a horizontal row keep one outer height", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Control-row metrics run once on Chromium");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/");
  await expect(page.locator(".demo-header__actions")).toBeVisible();

  const findMismatches = () =>
    page.evaluate(() => {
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
      const describe = (element: Element) =>
        `${element.tagName.toLowerCase()}.${String(element.className)
          .replace(/\s+/g, ".")
          .slice(0, 80)} [${(
          element.getAttribute("aria-label") ??
          element.textContent ??
          ""
        )
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 32)}]`;
      const mismatches: Array<{ parent: string; first: string; second: string }> = [];

      for (const parent of document.querySelectorAll("*")) {
        const style = getComputedStyle(parent);
        const isRowFlex = style.display === "flex" && style.flexDirection === "row";
        const isGrid = style.display.includes("grid");
        if ((!isRowFlex && !isGrid) || style.visibility === "hidden") {
          continue;
        }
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
                parent: describe(parent),
                first: `${describe(controls[first])} h=${firstRect.height.toFixed(2)}`,
                second: `${describe(controls[second])} h=${secondRect.height.toFixed(2)}`,
              });
            }
          }
        }
      }

      return mismatches;
    });

  await expect(findMismatches()).resolves.toEqual([]);
  const headerGeometry = await page
    .locator(".demo-header__actions > .mf-segmented")
    .evaluateAll((controls) =>
      controls.map((control) => ({
        outerHeight: control.getBoundingClientRect().height,
        itemHeights: [...control.querySelectorAll(".mf-segmented__item")].map(
          (item) => item.getBoundingClientRect().height,
        ),
      })),
    );
  expect(new Set(headerGeometry.map(({ outerHeight }) => outerHeight)).size).toBe(1);
  expect(headerGeometry.every(({ itemHeights }) => itemHeights.length > 0)).toBe(true);
  expect(new Set(headerGeometry.flatMap(({ itemHeights }) => itemHeights)).size).toBe(1);
  const headerControlHeights = await page
    .locator(
      ".demo-header__actions > .mf-segmented, .demo-header__actions > .mf-select__trigger",
    )
    .evaluateAll((controls) =>
      controls.map((control) => control.getBoundingClientRect().height),
    );
  expect(new Set(headerControlHeights.map(Math.round)).size).toBe(1);
  await page
    .getByRole("group", { name: "组件密度" })
    .getByRole("button", { name: "紧凑" })
    .click();
  await expect(findMismatches()).resolves.toEqual([]);
  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(findMismatches()).resolves.toEqual([]);
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(findMismatches()).resolves.toEqual([]);
});

test("generated component reference exposes metadata and import guidance", async ({
  page,
}) => {
  await page.goto("/#component/DataGrid");
  await expect(page.getByRole("heading", { name: "DataGrid" })).toBeVisible();
  await expect(page.getByText("beta", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("@monoform-ui/react/data")).toBeVisible();
  await expect(page.getByText("服务端受控模式仍在 Beta")).toBeVisible();
  await expect(page.getByRole("region", { name: "DataGrid Playground" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "尺寸矩阵" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "状态矩阵" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "360 / 768 / 1200" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "主要 Props" })).toBeVisible();
  await expect(page.getByRole("region", { name: "使用建议" })).toBeVisible();
});

test("component playground controls drive the real component props", async ({ page }) => {
  await page.goto("/#component/Button");
  const preview = page.locator(".demo-doc-preview");
  await page
    .getByRole("group", { name: "组件尺寸" })
    .getByRole("button", {
      name: "大",
    })
    .click();
  await expect(preview.getByRole("button", { name: "保存更改" })).toHaveClass(
    /mf-button--lg/,
  );
  await page
    .getByRole("group", { name: "组件状态" })
    .getByRole("button", {
      name: "加载",
    })
    .click();
  await expect(preview.getByRole("button", { name: "保存更改" })).toHaveAttribute(
    "aria-busy",
    "true",
  );
});

test("catalog cards use the directional corner border only in dark mode", async ({
  page,
}) => {
  await page.goto("/#catalog");
  const card = page.locator(".demo-catalog-card").first();
  await expect(
    page.locator(".mf-card svg[data-card-corner-border]").first(),
  ).toBeVisible();
  const darkCardCounts = await page.evaluate(() => ({
    cards: document.querySelectorAll(".mf-card").length,
    borders: document.querySelectorAll(".mf-card > svg[data-card-corner-border]").length,
  }));
  expect(darkCardCounts.borders).toBe(darkCardCounts.cards);
  const border = await card.locator("svg[data-card-corner-border]").evaluate((svg) => {
    const host = svg.parentElement!;
    const radius = Number.parseFloat(getComputedStyle(host).borderTopRightRadius);
    const topRight = svg.querySelector<SVGPathElement>(
      '[data-segment="top-right-corner"]',
    )!;
    const bottomLeft = svg.querySelector<SVGPathElement>(
      '[data-segment="bottom-left-corner"]',
    )!;
    const gradients = [...svg.querySelectorAll("linearGradient")].map((gradient) => ({
      units: gradient.getAttribute("gradientUnits"),
      x1: Number(gradient.getAttribute("x1")),
      y1: Number(gradient.getAttribute("y1")),
      x2: Number(gradient.getAttribute("x2")),
      y2: Number(gradient.getAttribute("y2")),
      stops: [...gradient.querySelectorAll("stop")].map(
        (stop) => getComputedStyle(stop).stopColor,
      ),
    }));
    return {
      expectedArc: (Math.PI * Math.max(0, radius - 0.5)) / 2,
      topRightLength: topRight.getTotalLength(),
      bottomLeftLength: bottomLeft.getTotalLength(),
      topRightStroke: topRight.getAttribute("stroke"),
      bottomLeftStroke: bottomLeft.getAttribute("stroke"),
      topStroke: getComputedStyle(svg.querySelector('[data-segment="top"]')!).stroke,
      rightStroke: getComputedStyle(svg.querySelector('[data-segment="right"]')!).stroke,
      gradients,
    };
  });
  expect(border.topStroke).toBe("rgb(42, 42, 42)");
  expect(border.rightStroke).toBe("rgb(13, 15, 18)");
  expect(border.topRightStroke).toContain("url(#");
  expect(border.bottomLeftStroke).toContain("url(#");
  expect(border.bottomLeftStroke).not.toBe(border.topRightStroke);
  expect(border.topRightLength).toBeCloseTo(border.expectedArc, 1);
  expect(border.bottomLeftLength).toBeCloseTo(border.expectedArc, 1);
  expect(border.gradients).toHaveLength(2);
  for (const gradient of border.gradients) {
    expect(gradient.units).toBe("userSpaceOnUse");
    expect(gradient.x2).toBeGreaterThan(gradient.x1);
    expect(gradient.y2).toBeGreaterThan(gradient.y1);
    expect(gradient.stops).toEqual(["rgb(42, 42, 42)", "rgb(13, 15, 18)"]);
  }

  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-theme",
    "light",
  );
  await expect(card.locator("svg[data-card-corner-border]")).toBeHidden();
  const visibleLightBorders = await page
    .locator(".mf-card > svg[data-card-corner-border]:visible")
    .count();
  expect(visibleLightBorders).toBe(0);
});

test("surface panels use the directional border in dark mode", async ({ page }) => {
  await page.goto("/#component/Surface");
  const strokes = await page
    .locator(".demo-doc-preview .mf-surface")
    .first()
    .evaluate((surface) => {
      const svg = surface.querySelector(":scope > svg[data-card-corner-border]")!;
      return {
        display: getComputedStyle(svg).display,
        top: getComputedStyle(svg.querySelector('[data-segment="top"]')!).stroke,
        right: getComputedStyle(svg.querySelector('[data-segment="right"]')!).stroke,
      };
    });

  expect(strokes).toEqual({
    display: "block",
    top: "rgb(42, 42, 42)",
    right: "rgb(13, 15, 18)",
  });
});

test("ambient drift is explicit and becomes static under reduced motion", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Motion regression runs once on Chromium");
  await page.goto("/#component/Backdrop");
  const backdrop = page.locator(".demo-doc-preview .mf-backdrop").first();
  await expect(backdrop).toBeVisible();
  await expect
    .poll(() =>
      backdrop.evaluate((element) => getComputedStyle(element, "::before").animationName),
    )
    .toBe("mf-ambient-drift-a");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect
    .poll(() =>
      backdrop.evaluate((element) => getComputedStyle(element, "::before").animationName),
    )
    .toBe("none");
});

test("ordinary cards and data surfaces stay image-free and low noise", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Surface regression runs once on Chromium");
  await page.goto("/#component/Card");
  const card = page.locator(".demo-doc-preview .mf-card").first();
  await expect(card).toBeVisible();

  const surfaceState = await card.evaluate((element) => ({
    images: element.querySelectorAll("img").length,
    cardShadow: getComputedStyle(element).boxShadow,
    cardBackdrop: getComputedStyle(element).backdropFilter,
  }));

  expect(surfaceState).toEqual({
    images: 0,
    cardShadow: "none",
    cardBackdrop: "none",
  });

  await page.goto("/#component/DataGrid");
  const dataPreview = page.locator(".demo-doc-preview");
  await expect(dataPreview).toBeVisible();
  const dataState = await page.evaluate(() => {
    const preview = document.querySelector<HTMLElement>(".demo-doc-preview");
    return {
      images: preview?.querySelectorAll("img").length ?? -1,
      blurs: preview
        ? [...preview.querySelectorAll<HTMLElement>("*")].filter(
            (element) => getComputedStyle(element).backdropFilter !== "none",
          ).length
        : -1,
    };
  });
  expect(dataState).toEqual({ images: 0, blurs: 0 });
});

test("dual navigation uses the approved widths and tonal hierarchy", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium",
    "Desktop double-navigation metrics run on Chromium",
  );
  await page.goto("/#component/PrimaryNavigation");
  const shell = page.locator(".demo-doc-dual-nav .mf-app-shell");
  await expect(shell).toBeVisible();

  const readLayout = () =>
    shell.evaluate((element) => {
      const rail = element.querySelector<HTMLElement>(".mf-primary-navigation")!;
      const secondary = element.querySelector<HTMLElement>(".mf-sidebar")!;
      const content = element.querySelector<HTMLElement>(".mf-app-shell__main")!;
      return {
        railWidth: rail.getBoundingClientRect().width,
        secondaryWidth: secondary.getBoundingClientRect().width,
        contentWidth: content.getBoundingClientRect().width,
        railBackground: getComputedStyle(rail).backgroundColor,
        secondaryBackground: getComputedStyle(secondary).backgroundColor,
        contentBackground: getComputedStyle(content).backgroundColor,
      };
    });

  const dark = await readLayout();
  expect(dark.railWidth).toBe(64);
  expect(dark.secondaryWidth).toBe(248);
  expect(dark.contentWidth).toBeGreaterThan(240);
  expect(dark.railBackground).toBe("rgb(30, 30, 30)");
  expect(dark.secondaryBackground).toBe("rgb(24, 24, 24)");
  expect(dark.contentBackground).toBe("rgb(18, 18, 18)");

  await page
    .getByRole("group", { name: "预览主题" })
    .getByRole("button", { name: "浅色" })
    .click();
  const light = await readLayout();
  expect(light.railBackground).toBe("rgb(242, 242, 242)");
  expect(light.secondaryBackground).toBe("rgb(249, 249, 249)");
  expect(light.contentBackground).toBe("rgb(255, 255, 255)");
});

test("dual navigation keeps the rail and opens a contained secondary drawer", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Double navigation mobile flow runs on Chromium");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#component/PrimaryNavigation");

  const preview = page.locator(".demo-doc-dual-nav");
  const primary = preview.getByRole("navigation", { name: "一级导航" });
  const active = primary.getByRole("button", { name: "工作区" });
  const sidebar = preview.locator(".mf-sidebar");
  await expect(primary).toBeVisible();
  await expect(sidebar).toHaveAttribute("inert");

  await active.click();
  await expect(preview.locator(".mf-app-shell")).toHaveAttribute(
    "data-sidebar-open",
    "true",
  );
  await expect(sidebar).not.toHaveAttribute("inert");
  await expect(preview.locator(".mf-sidebar__mobile-close")).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(preview.locator(".mf-app-shell")).not.toHaveAttribute("data-sidebar-open");
  await expect(sidebar).toHaveAttribute("inert");
  await expect(active).toBeFocused();
});

test("documentation retains both classic and rail navigation layouts", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium",
    "Desktop shell documentation audit runs on Chromium",
  );
  await page.goto("/#patterns");

  const classic = page.locator(".demo-shell-preview--classic");
  const rail = page.locator(".demo-shell-preview--rail");
  await expect(classic.locator(".mf-app-shell__header")).toBeVisible();
  await expect(classic.locator(".mf-sidebar")).toBeVisible();
  await expect(classic.locator(".mf-primary-navigation")).toHaveCount(0);

  await expect(rail.locator(".mf-primary-navigation")).toBeVisible();
  await expect(rail.locator(".mf-sidebar")).toBeVisible();
  await expect(rail.locator(".mf-app-shell__header")).toHaveCount(0);
});

test("explicit control size overrides compact density", async ({ page }) => {
  await page.goto("/#component/Input");
  await page
    .getByRole("group", { name: "预览密度" })
    .getByRole("button", { name: "紧凑" })
    .click();
  await page
    .getByRole("group", { name: "组件尺寸" })
    .getByRole("button", { name: "大" })
    .click();
  const input = page.locator(".demo-doc-preview input");
  await expect(input).toHaveClass(/mf-control-size-lg/);
  const minHeight = await input.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).minHeight),
  );
  expect(minHeight).toBeGreaterThanOrEqual(46);
});

test("segmented selected surface is one step lighter than its track", async ({
  page,
}) => {
  const readSurfaces = () =>
    page.evaluate(() => {
      const track = document.querySelector(
        ".demo-doc-playground .mf-segmented",
      ) as HTMLElement;
      const selected = track.querySelector(
        '.mf-segmented__item[aria-pressed="true"]',
      ) as HTMLElement;
      const border = selected.querySelector("svg[data-card-corner-border]");
      const selectedRect = selected.getBoundingClientRect();
      const borderRect = border?.getBoundingClientRect();
      return {
        track: getComputedStyle(track).backgroundColor,
        selected: getComputedStyle(selected).backgroundColor,
        borderVisible: Boolean(border && getComputedStyle(border).display !== "none"),
        borderInset: borderRect ? borderRect.left - selectedRect.left : null,
        borderWidth: borderRect?.width ?? null,
        selectedWidth: selectedRect.width,
        topStroke: getComputedStyle(selected.querySelector('[data-segment="top"]')!)
          .stroke,
        rightStroke: getComputedStyle(selected.querySelector('[data-segment="right"]')!)
          .stroke,
        gradientStops: [
          ...selected.querySelectorAll("svg[data-card-corner-border] stop"),
        ].map((stop) => getComputedStyle(stop).stopColor),
      };
    });

  await page.goto("/#component/SegmentedControl");
  await expect(page.locator(".demo-doc-playground .mf-segmented").first()).toBeVisible();
  const dark = await readSurfaces();
  expect(dark.track).toBe("rgb(10, 10, 10)");
  expect(dark.selected).toBe("rgb(35, 35, 35)");
  expect(dark.borderVisible).toBe(true);
  expect(dark.borderInset).toBe(0);
  expect(dark.borderWidth).toBe(dark.selectedWidth);
  expect(dark.topStroke).toBe("rgb(54, 54, 54)");
  expect(dark.rightStroke).toBe("rgb(30, 30, 30)");
  expect(dark.gradientStops).toEqual([
    "rgb(54, 54, 54)",
    "rgb(30, 30, 30)",
    "rgb(54, 54, 54)",
    "rgb(30, 30, 30)",
  ]);

  await page
    .getByRole("group", { name: "预览主题" })
    .getByRole("button", {
      name: "浅色",
    })
    .click();
  const light = await readSurfaces();
  expect(light.track).toBe("rgb(242, 242, 242)");
  expect(light.selected).toBe("rgb(255, 255, 255)");
  expect(light.borderVisible).toBe(false);
});

test("the documentation does not overflow narrow viewports", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Main showcase runs on Chromium");
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    body: document.body.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport + 1);
});

test("representative core and data interactions remain usable", async ({ page }) => {
  await page.goto("/#component/DataGrid");
  const search = page.locator(".demo-doc-preview").getByRole("searchbox").first();
  await search.fill("策略复核");
  await expect(page.locator(".demo-doc-preview")).toContainText("策略复核");

  await page.goto("/#component/Dialog");
  await page
    .locator(".demo-doc-preview")
    .getByRole("button", { name: "打开对话框" })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("clickable table rows are keyboard focusable and activatable", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Keyboard regression runs on Chromium");
  await page.goto("/#data");
  const row = page.getByRole("row", { name: /打开运行/ }).first();
  await expect(row).toHaveAttribute("tabindex", "0");
  await row.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await expect(row).toBeFocused();
});

test("closed mobile sidebar is removed from focus navigation", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Responsive focus regression runs on Chromium");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/#component/Sidebar");
  const sidebar = page.locator(".demo-doc-preview .mf-sidebar");
  await expect(sidebar).toHaveAttribute("aria-hidden", "true");
  await expect(sidebar).toHaveAttribute("inert");
  const focusable = await sidebar.evaluate(
    (element) =>
      [
        ...element.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((item) => getComputedStyle(item).visibility !== "hidden").length,
  );
  expect(focusable).toBe(0);
});

test("dark active segmented controls use the approved surface color", async ({
  page,
}) => {
  await page.goto("/#component/SegmentedControl");
  const activeOption = page
    .locator(".demo-doc-preview")
    .getByRole("button", { name: "列表" });
  await expect(page.locator(".demo-doc-preview .mf-segmented")).toHaveCSS(
    "background-color",
    "rgb(10, 10, 10)",
  );
  await expect(activeOption).toHaveCSS("background-color", "rgb(35, 35, 35)");
  await expect(activeOption).toHaveCSS("border-color", "rgba(0, 0, 0, 0)");

  await page
    .getByRole("group", { name: "预览主题" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(page.locator(".demo-doc-preview .mf-segmented")).not.toHaveCSS(
    "background-color",
    "rgb(10, 10, 10)",
  );
  await expect(activeOption).not.toHaveCSS("background-color", "rgb(35, 35, 35)");
  await expect(activeOption).toHaveCSS("border-color", "rgba(0, 0, 0, 0)");
  await expect(activeOption).toHaveCSS("box-shadow", "none");
});

test("catalog summary cards use the lighter directional border", async ({ page }) => {
  await page.goto("/#catalog");
  const summary = page.locator(".demo-catalog-summary-item").first();
  const strokes = await summary.evaluate((card) => {
    const svg = card.querySelector("svg[data-card-corner-border]")!;
    return {
      top: getComputedStyle(svg.querySelector('[data-segment="top"]')!).stroke,
      left: getComputedStyle(svg.querySelector('[data-segment="left"]')!).stroke,
      right: getComputedStyle(svg.querySelector('[data-segment="right"]')!).stroke,
      bottom: getComputedStyle(svg.querySelector('[data-segment="bottom"]')!).stroke,
    };
  });

  expect(strokes).toEqual({
    top: "rgb(42, 42, 42)",
    left: "rgb(42, 42, 42)",
    right: "rgb(13, 15, 18)",
    bottom: "rgb(13, 15, 18)",
  });
});

test("data grid toolbar controls share the same row height", async ({ page }) => {
  await page.goto("/#data-grid");
  const toolbar = page.locator("#data-grid .mf-data-grid__toolbar");
  const targets = [
    toolbar.locator(".mf-search"),
    toolbar.getByRole("button", { name: "筛选" }),
    toolbar.getByRole("button", { name: "导出" }),
    toolbar.getByRole("button", { name: "列" }),
  ];
  const heights = await Promise.all(
    targets.map((target) =>
      target.evaluate((element) => element.getBoundingClientRect().height),
    ),
  );
  expect(new Set(heights).size).toBe(1);
  expect(heights[0]).toBeGreaterThanOrEqual(32);
});

test("workspace sections follow the left navigation order", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Ordering audit runs on Chromium");
  await page.goto("/");
  const ids = await page
    .locator('.demo-sidebar a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((link) => link.getAttribute("href")?.slice(1))
        .filter((id): id is string => Boolean(id)),
    );
  const positions = await page.evaluate(
    (sectionIds) =>
      sectionIds.map((id) => {
        const element = document.getElementById(id);
        return element
          ? element.getBoundingClientRect().top + window.scrollY
          : Number.NaN;
      }),
    ids,
  );

  expect(ids.length).toBeGreaterThan(10);
  expect(positions.every(Number.isFinite)).toBe(true);
  for (let index = 1; index < positions.length; index += 1) {
    expect(positions[index], ids[index]).toBeGreaterThan(positions[index - 1]);
  }
});
