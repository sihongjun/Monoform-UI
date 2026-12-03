import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AppShell,
  CommandPalette,
  NavMenu,
  NavigationMenu,
  PageBreadcrumb,
  PageHeader,
  PrimaryNavigation,
  Sidebar,
  ThemeProvider,
  type NavMenuGroup,
} from "./index";

const groups: NavMenuGroup[] = [
  {
    id: "workspace",
    label: "工作区",
    items: [
      { id: "overview", label: "概览", href: "#overview" },
      {
        id: "runs",
        label: "运行",
        children: [
          { id: "active", label: "进行中", href: "#active" },
          { id: "history", label: "历史", href: "#history", badge: { label: 12 } },
        ],
      },
    ],
  },
];

describe("navigation foundation", () => {
  it("renders a persistent primary navigation above the secondary sidebar", () => {
    const onPrimarySelect = vi.fn();
    const { container } = render(
      <ThemeProvider>
        <AppShell
          primarySidebar={
            <PrimaryNavigation
              activeId="workspace"
              onItemSelect={onPrimarySelect}
              items={[
                { id: "workspace", label: "工作区", icon: <span>W</span> },
                {
                  id: "data",
                  label: "数据",
                  icon: <span>D</span>,
                  href: "#data",
                },
                {
                  id: "settings",
                  label: "设置",
                  icon: <span>S</span>,
                  disabled: true,
                },
              ]}
            />
          }
          sidebar={
            <Sidebar collapsible={false}>
              <NavMenu groups={groups} activeId="overview" />
            </Sidebar>
          }
        >
          <h1>双导航内容</h1>
        </AppShell>
      </ThemeProvider>,
    );

    const shell = container.querySelector(".mf-app-shell");
    const primary = screen.getByRole("navigation", { name: "一级导航" });
    const secondary = container.querySelector(".mf-sidebar");
    expect(shell).toHaveAttribute("data-has-primary-sidebar", "true");
    expect(container.querySelector(".mf-app-shell__body")?.firstElementChild).toBe(
      primary,
    );
    expect(primary.nextElementSibling).toBe(secondary);
    expect(screen.getByRole("button", { name: "工作区" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("link", { name: "数据" })).toHaveAttribute("href", "#data");
    expect(screen.getByRole("button", { name: "设置" })).toBeDisabled();
    expect(onPrimarySelect).not.toHaveBeenCalled();
  });

  it("provides a skip link, mobile trigger and collapsible sidebar", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ThemeProvider>
        <AppShell
          header={<strong>Monoform</strong>}
          sidebar={
            <Sidebar>
              <NavMenu groups={groups} activeId="active" defaultExpanded={["runs"]} />
            </Sidebar>
          }
        >
          <h1>页面内容</h1>
        </AppShell>
      </ThemeProvider>,
    );

    expect(screen.getByRole("link", { name: "跳到主要内容" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "打开导航" }));
    expect(container.querySelector(".mf-app-shell")).toHaveAttribute(
      "data-sidebar-open",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "收起侧栏" }));
    expect(container.querySelector(".mf-app-shell")).toHaveAttribute(
      "data-sidebar-collapsed",
      "true",
    );
    expect(screen.getByRole("link", { name: /进行中/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("renders top navigation and page header semantics", () => {
    render(
      <ThemeProvider>
        <NavigationMenu
          items={[
            { id: "home", label: "首页", href: "#home", active: true },
            {
              id: "product",
              label: "产品",
              children: [
                { id: "agents", label: "智能体", href: "#agents" },
                { id: "data", label: "数据", href: "#data" },
              ],
            },
          ]}
        />
        <PageHeader
          breadcrumbs={<span>工作区 / 智能体</span>}
          title="运行记录"
          description="查看全部智能体执行链路。"
          status={<span>运行中</span>}
          actions={<button type="button">新建运行</button>}
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("link", { name: "首页" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "产品" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "运行记录" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "新建运行" })).toBeInTheDocument();
  });

  it("renders a standard page breadcrumb with a parent-page entry", () => {
    render(
      <ThemeProvider>
        <PageBreadcrumb
          back={{ label: "返回平台", href: "#platform" }}
          items={[
            { label: "全部资源", href: "#resources" },
            { label: "平台", href: "#platform" },
            { label: "运行时" },
          ]}
        />
      </ThemeProvider>,
    );

    const breadcrumb = screen.getByRole("navigation", { name: "面包屑导航" });
    expect(breadcrumb).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "返回平台" })).toHaveAttribute(
      "href",
      "#platform",
    );
    expect(screen.getByRole("link", { name: "全部资源" })).toHaveAttribute(
      "href",
      "#resources",
    );
    expect(screen.getByText("运行时")).toHaveAttribute("aria-current", "page");
  });

  it("removes a closed mobile sidebar from navigation and manages focus", async () => {
    const user = userEvent.setup();
    const media = vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query.includes("max-width"),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));

    const { container, unmount } = render(
      <ThemeProvider>
        <AppShell
          header={<strong>Monoform</strong>}
          sidebar={
            <Sidebar>
              <NavMenu groups={groups} activeId="overview" />
            </Sidebar>
          }
        >
          <h1>页面内容</h1>
        </AppShell>
      </ThemeProvider>,
    );

    const sidebar = container.querySelector<HTMLElement>(".mf-sidebar");
    expect(sidebar).toHaveAttribute("inert");
    expect(sidebar).toHaveAttribute("aria-hidden", "true");

    const trigger = screen.getByRole("button", { name: "打开导航" });
    await user.click(trigger);
    const close = container.querySelector<HTMLButtonElement>(".mf-sidebar__mobile-close");
    await waitFor(() => expect(close).toHaveFocus());
    expect(sidebar).not.toHaveAttribute("inert");

    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(container.querySelector(".mf-app-shell")).not.toHaveAttribute(
        "data-sidebar-open",
      ),
    );
    await waitFor(() => expect(trigger).toHaveFocus());

    unmount();
    media.mockRestore();
  });

  it("opens the secondary navigation from the persistent rail and restores focus", async () => {
    const user = userEvent.setup();
    const media = vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query.includes("max-width"),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));
    const onPrimarySelect = vi.fn();

    const { container, unmount } = render(
      <ThemeProvider>
        <AppShell
          primarySidebar={
            <PrimaryNavigation
              activeId="workspace"
              onItemSelect={onPrimarySelect}
              items={[
                { id: "workspace", label: "工作区", icon: <span>W</span> },
                { id: "data", label: "数据", icon: <span>D</span> },
              ]}
            />
          }
          sidebar={
            <Sidebar collapsible={false}>
              <NavMenu groups={groups} activeId="overview" />
            </Sidebar>
          }
        >
          <h1>双导航内容</h1>
        </AppShell>
      </ThemeProvider>,
    );

    const sidebar = container.querySelector<HTMLElement>(".mf-sidebar");
    const active = screen.getByRole("button", { name: "工作区" });
    expect(sidebar).toHaveAttribute("inert");

    await user.click(active);
    expect(onPrimarySelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "workspace" }),
    );
    expect(container.querySelector(".mf-app-shell")).toHaveAttribute(
      "data-sidebar-open",
      "true",
    );
    const close = container.querySelector<HTMLButtonElement>(".mf-sidebar__mobile-close");
    await waitFor(() => expect(close).toHaveFocus());

    await user.keyboard("{Escape}");
    await waitFor(() => expect(active).toHaveFocus());
    expect(sidebar).toHaveAttribute("inert");

    unmount();
    media.mockRestore();
  });

  it("filters and runs commands from the command palette", async () => {
    const user = userEvent.setup();
    const onSettings = vi.fn();
    const onAgents = vi.fn();
    render(
      <ThemeProvider>
        <CommandPalette
          showTrigger
          commands={[
            {
              id: "agents",
              label: "打开智能体",
              group: "页面",
              onSelect: onAgents,
            },
            {
              id: "settings",
              label: "打开设置",
              group: "页面",
              keywords: ["偏好", "配置"],
              onSelect: onSettings,
            },
          ]}
        />
      </ThemeProvider>,
    );

    const trigger = screen.getByRole("button", { name: "打开命令面板 ⌘K" });
    await user.click(trigger);
    const search = screen.getByRole("combobox", { name: "搜索页面或运行命令…" });
    expect(search).toHaveFocus();
    const initialActive = search.getAttribute("aria-activedescendant");
    await user.keyboard("{ArrowDown}");
    expect(search).toHaveAttribute("aria-activedescendant");
    expect(search.getAttribute("aria-activedescendant")).not.toBe(initialActive);
    for (const option of screen.getAllByRole("option")) {
      expect(option).toHaveAttribute("tabindex", "-1");
    }
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());

    await user.click(trigger);
    await user.type(
      screen.getByRole("combobox", { name: "搜索页面或运行命令…" }),
      "配置",
    );
    await user.click(screen.getByRole("option", { name: /打开设置/ }));
    expect(onSettings).toHaveBeenCalledOnce();
    expect(onAgents).not.toHaveBeenCalled();
  });

  it("routes command failures to the error callback", async () => {
    const user = userEvent.setup();
    const error = new Error("failed");
    const onCommandError = vi.fn();
    render(
      <ThemeProvider>
        <CommandPalette
          showTrigger
          onCommandError={onCommandError}
          commands={[
            {
              id: "fail",
              label: "执行失败",
              onSelect: () => Promise.reject(error),
            },
          ]}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "打开命令面板 ⌘K" }));
    await user.click(screen.getByRole("option", { name: /执行失败/ }));
    expect(onCommandError).toHaveBeenCalledWith(
      error,
      expect.objectContaining({ id: "fail" }),
    );
  });
});
