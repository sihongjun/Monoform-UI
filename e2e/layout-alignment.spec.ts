import { expect, test, type Page } from "@playwright/test";

async function expectFormControlAlignment(page: Page) {
  const metrics = await page.evaluate(() => {
    const center = (rect: DOMRect) => (rect.top + rect.bottom) / 2;
    const textCenter = (element: Element) => {
      const elementRect = element.getBoundingClientRect();
      if (elementRect.width > 0 && elementRect.height > 0) {
        return center(elementRect);
      }
      const range = document.createRange();
      range.selectNodeContents(element);
      return center(range.getBoundingClientRect());
    };
    const records: Array<{ name: string; delta: number }> = [];

    document.querySelectorAll(".mf-select__trigger").forEach((root, index) => {
      const icon = root.querySelector(".mf-select__icon");
      const value = root.firstElementChild;
      if (icon && value) {
        records.push({
          name: `Select ${index}`,
          delta: center(icon.getBoundingClientRect()) - textCenter(value),
        });
      }
    });

    for (const selector of [
      ".mf-datepicker__trigger",
      ".mf-tree-select__trigger",
      ".mf-file-input__trigger",
    ]) {
      document.querySelectorAll(selector).forEach((root, index) => {
        const icon = root.querySelector(":scope > svg");
        const label = root.querySelector(":scope > span");
        if (icon && label) {
          records.push({
            name: `${selector} ${index}`,
            delta: center(icon.getBoundingClientRect()) - textCenter(label),
          });
        }
      });
    }

    document.querySelectorAll(".mf-search").forEach((root, index) => {
      const icon = root.querySelector(".mf-search__icon");
      const input = root.querySelector("input");
      if (icon && input) {
        records.push({
          name: `SearchInput ${index}`,
          delta:
            center(icon.getBoundingClientRect()) - center(input.getBoundingClientRect()),
        });
      }
    });

    document.querySelectorAll(".mf-button").forEach((root, index) => {
      const icon = root.querySelector(":scope > svg");
      const label = root.querySelector(".mf-button__label");
      const labelRect = label?.getBoundingClientRect();
      if (
        icon &&
        label?.textContent?.trim() &&
        labelRect &&
        labelRect.width > 0 &&
        labelRect.height > 0
      ) {
        records.push({
          name: `Button ${index}`,
          delta: center(icon.getBoundingClientRect()) - textCenter(label),
        });
      }
    });

    const fixture = document.createElement("div");
    fixture.className = "mf-root";
    fixture.innerHTML = `
      <button class="mf-tabs__trigger" type="button">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"></svg>
        <span>活动</span>
      </button>
      <a class="mf-nav-menu__item" href="#">
        <span class="mf-nav-menu__icon">
          <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true"></svg>
        </span>
        <span class="mf-nav-menu__label">概览</span>
      </a>
      <a class="mf-breadcrumb__link" href="#">
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"></svg>
        <span>工作区</span>
      </a>
    `;
    document.body.append(fixture);

    const tab = fixture.querySelector(".mf-tabs__trigger");
    if (tab) {
      records.push({
        name: "Tabs",
        delta:
          center(tab.querySelector("svg")!.getBoundingClientRect()) -
          textCenter(tab.querySelector("span")!),
      });
    }

    const navItem = fixture.querySelector(".mf-nav-menu__item");
    if (navItem) {
      records.push({
        name: "NavMenu",
        delta:
          center(navItem.querySelector(".mf-nav-menu__icon")!.getBoundingClientRect()) -
          textCenter(navItem.querySelector(".mf-nav-menu__label")!),
      });
    }

    const breadcrumb = fixture.querySelector(".mf-breadcrumb__link");
    if (breadcrumb) {
      records.push({
        name: "Breadcrumb",
        delta:
          center(breadcrumb.querySelector("svg")!.getBoundingClientRect()) -
          textCenter(breadcrumb.querySelector("span")!),
      });
    }

    fixture.remove();
    return records;
  });

  expect(metrics.length, "alignment targets should be rendered").toBeGreaterThan(8);
  for (const { name, delta } of metrics) {
    expect(Math.abs(delta), `${name} vertical center delta`).toBeLessThanOrEqual(1);
  }
}

test("sticky docs shell keeps the sidebar attached to the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#forms");
  await page.waitForTimeout(300);

  const initial = await page.evaluate(() => {
    const header = document.querySelector(".demo-header")!.getBoundingClientRect();
    const sidebar = document.querySelector(".demo-sidebar")!.getBoundingClientRect();
    return {
      headerHeight: header.height,
      sidebarWidth: sidebar.width,
      sidebarTop: sidebar.top,
    };
  });

  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(200);

  const scrolled = await page.evaluate(() => {
    const header = document.querySelector(".demo-header")!.getBoundingClientRect();
    const sidebar = document.querySelector(".demo-sidebar")!.getBoundingClientRect();
    return {
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
      headerTop: header.top,
      headerBottom: header.bottom,
      sidebarTop: sidebar.top,
      sidebarBottom: sidebar.bottom,
      sidebarWidth: sidebar.width,
    };
  });

  expect(scrolled.scrollY).toBeGreaterThan(0);
  expect(Math.abs(scrolled.headerTop)).toBeLessThanOrEqual(1);
  expect(Math.abs(scrolled.sidebarTop - scrolled.headerBottom)).toBeLessThanOrEqual(1);
  expect(Math.abs(scrolled.sidebarBottom - scrolled.viewportHeight)).toBeLessThanOrEqual(
    1,
  );
  expect(Math.abs(scrolled.sidebarWidth - initial.sidebarWidth)).toBeLessThanOrEqual(1);
  expect(Math.abs(initial.sidebarTop - initial.headerHeight)).toBeLessThanOrEqual(1);
});

test("form control icon and text centers stay aligned", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/#forms");
  await page.waitForTimeout(300);

  await expectFormControlAlignment(page);

  await page
    .getByRole("group", { name: "组件密度" })
    .getByRole("button", {
      name: "紧凑",
    })
    .click();
  await expectFormControlAlignment(page);

  await page
    .getByRole("banner")
    .getByRole("group", { name: "外观模式" })
    .getByRole("button", { name: "浅色" })
    .click();
  await expect(page.locator(".mf-root[lang]").first()).toHaveAttribute(
    "data-mf-theme",
    "light",
  );
  await expectFormControlAlignment(page);
});

test("peer modules align shared horizontal and vertical landmarks", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto("/");

  const metrics = await page.evaluate(() => {
    const root = document.createElement("div");
    root.className = "mf-root alignment-fixture";
    root.dataset.mfTheme = "dark";
    root.dataset.mfDensity = "comfortable";
    root.innerHTML = `
      <div class="alignment-grid">
        <section class="mf-card alignment-card">
          <div class="mf-card__header">
            <div>
              <h3 class="mf-card__title">Alpha</h3>
            </div>
          </div>
          <div class="mf-card__content alignment-content">
            <div>Left primary</div>
            <div class="alignment-divider">Left secondary</div>
          </div>
          <div class="mf-card__footer">Footer</div>
        </section>
        <section class="mf-card alignment-card">
          <div class="mf-card__header">
            <div>
              <h3 class="mf-card__title">Beta</h3>
              <p class="mf-card__description">Longer required context.</p>
            </div>
          </div>
          <div class="mf-card__content alignment-content">
            <div>Right primary</div>
            <div class="alignment-divider">Right secondary</div>
          </div>
          <div class="mf-card__footer">Footer</div>
        </section>
      </div>
    `;
    const style = document.createElement("style");
    style.textContent = `
      .alignment-fixture { padding: 24px; }
      .alignment-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-template-rows: auto minmax(0, 1fr) auto;
        gap: 16px;
      }
      .alignment-card {
        display: grid;
        grid-row: span 3;
        grid-template-rows: subgrid;
      }
      .alignment-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0;
        border-top: 1px solid var(--mf-border-soft);
      }
      .alignment-divider {
        padding-left: 12px;
        border-left: 1px solid var(--mf-border-soft);
      }
    `;
    root.append(style);
    document.body.append(root);

    const cards = [...root.querySelectorAll<HTMLElement>(".alignment-card")];
    const contentLines = cards.map(
      (card) => card.querySelector(".alignment-content")!.getBoundingClientRect().top,
    );
    const dividerOffsets = cards.map((card) => {
      const cardRect = card.getBoundingClientRect();
      const dividerRect = card
        .querySelector(".alignment-divider")!
        .getBoundingClientRect();
      return dividerRect.left - cardRect.left;
    });
    const footerLines = cards.map(
      (card) => card.querySelector(".mf-card__footer")!.getBoundingClientRect().top,
    );
    root.remove();
    style.remove();

    return { contentLines, dividerOffsets, footerLines };
  });

  expect(Math.abs(metrics.contentLines[0] - metrics.contentLines[1])).toBeLessThanOrEqual(
    1,
  );
  expect(
    Math.abs(metrics.dividerOffsets[0] - metrics.dividerOffsets[1]),
  ).toBeLessThanOrEqual(1);
  expect(Math.abs(metrics.footerLines[0] - metrics.footerLines[1])).toBeLessThanOrEqual(
    1,
  );
});

test("sticky documentation chrome does not overflow responsive viewports", async ({
  page,
}) => {
  for (const width of [360, 768, 1200]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#forms");

    const dimensions = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      headerTop: document.querySelector(".demo-header")!.getBoundingClientRect().top,
    }));

    expect(dimensions.scrollWidth, `${width}px document overflow`).toBeLessThanOrEqual(
      dimensions.clientWidth,
    );
    expect(
      Math.abs(dimensions.headerTop),
      `${width}px sticky header`,
    ).toBeLessThanOrEqual(1);
  }
});
