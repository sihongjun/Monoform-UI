import type { ComponentDocContract } from "./schema";

export const navigationComponentContracts: ComponentDocContract[] = [
  {
    name: "Breadcrumb",
    level: "complete",
    definition: "底层面包屑组合原语，用于自定义页面或内容层级路径。",
    useWhen: ["需要完全控制路径项、分隔符或非标准层级展示。"],
    avoidWhen: ["页面只需要标准路径和上一级返回入口时。"],
    alternatives: [
      { component: "PageBreadcrumb", when: "需要标准页面路径和父级返回入口。" },
    ],
    anatomy: [
      { part: "Breadcrumb", purpose: "提供导航地标和可访问名称。" },
      { part: "BreadcrumbList", purpose: "承载有序路径。" },
      { part: "BreadcrumbItem", purpose: "承载单个路径项。" },
      { part: "BreadcrumbLink", purpose: "父级可导航项。" },
      { part: "BreadcrumbPage", purpose: "当前页非链接项。" },
      { part: "BreadcrumbSeparator", purpose: "路径分隔。" },
    ],
    behavior: {
      model: "组合式纯展示导航，由调用方提供路径和链接行为。",
      states: ["default", "current"],
    },
    interaction: {
      keyboard: ["链接遵循原生键盘行为。"],
      focus: "保持线性焦点顺序，当前页不进入链接焦点。",
    },
    content: {
      labels: ["每个路径项对应真实层级名称。"],
      localization: "默认地标名称由 LocaleProvider 提供。",
    },
    visual: {
      sizes: ["md"],
      density: "继承密度。",
      responsive: "允许自然换行，不放入带边框的 Card 中。",
    },
    related: ["PageBreadcrumb"],
    keywords: ["breadcrumb", "custom path", "面包屑", "路径"],
    exampleIds: ["breadcrumb-default"],
  },
  {
    name: "Pagination",
    level: "complete",
    definition: "在分页数据集之间导航，并表达当前页和总页数。",
    useWhen: ["结果集被分成稳定页，用户可以前后或跳页浏览。"],
    avoidWhen: ["数据应无限滚动、或总页数未知且无法稳定计算时。"],
    alternatives: [
      { component: "Button", when: "只有简单的上一项/下一项而不需要页码。" },
      { component: "DataGrid", when: "分页属于表格内置能力。" },
    ],
    anatomy: [
      { part: "上一页/下一页", purpose: "逐页导航。" },
      { part: "页码", purpose: "跳转到具体页。" },
      { part: "省略项", purpose: "压缩长页列表。" },
    ],
    behavior: {
      model: "受控 page 与 pageCount，边界页自动禁用方向按钮。",
      states: ["default", "current", "disabled"],
      events: ["onPageChange"],
    },
    interaction: {
      keyboard: ["所有页码按钮可用键盘激活。"],
      focus: "当前页使用 aria-current，焦点不因翻页丢失。",
    },
    content: {
      labels: ["上一页、下一页和页码名称可由 LocaleProvider 提供。"],
      empty: "pageCount 为 0 时不渲染分页。",
      localization: "页码和方向名称支持本地化。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "按钮高度继承密度。",
      responsive: "窄屏保持方向按钮可见并压缩中间页码。",
    },
    related: ["DataGrid", "Button"],
    keywords: ["pagination", "page", "next", "分页", "页码"],
    exampleIds: ["pagination-default"],
  },
  {
    name: "NavMenu",
    level: "complete",
    definition: "二级栏目导航菜单，支持分组、嵌套项、活动祖先和状态徽标。",
    useWhen: ["产品工作区需要稳定的栏目导航和层级入口。"],
    avoidWhen: ["导航是全局一级栏目、命令列表或普通内容列表时。"],
    alternatives: [
      { component: "NavigationMenu", when: "需要顶部全局导航或飞出菜单。" },
      { component: "PrimaryNavigation", when: "需要图标一级栏。" },
    ],
    anatomy: [
      { part: "分组标签", purpose: "组织栏目主题。" },
      { part: "菜单项", purpose: "承载链接、按钮、徽标和子项。" },
      { part: "展开控制", purpose: "控制嵌套项展开。" },
    ],
    behavior: {
      model: "由 groups 和 activeId 控制选中与活动祖先。",
      states: ["default", "active", "ancestor", "expanded", "disabled"],
      events: ["onItemSelect"],
    },
    interaction: {
      keyboard: ["Enter/Space 激活项；展开控制可键盘操作。"],
      focus: "折叠和展开不得丢失当前焦点。",
    },
    content: {
      labels: ["栏目名称保持稳定、短且不随运营活动频繁变化。"],
      empty: "空分组不应渲染无意义标题。",
      localization: "内置展开语义支持本地化。",
    },
    visual: {
      sizes: ["md"],
      density: "菜单项高度和缩进继承密度。",
      responsive: "移动端由 Sidebar 抽屉承载。",
    },
    related: ["Sidebar", "PrimaryNavigation", "NavigationMenu"],
    keywords: ["nav menu", "sidebar navigation", "栏目", "导航菜单"],
    exampleIds: ["nav-menu-default"],
  },
  {
    name: "Sidebar",
    level: "complete",
    definition: "应用外壳中的上下文侧栏，承载工作区导航或辅助内容。",
    useWhen: ["需要长期可见的二级导航、工作区上下文或辅助工具。"],
    avoidWhen: ["内容应属于主页面、或只是临时侧边详情时。"],
    alternatives: [
      { component: "Drawer", when: "侧边内容是临时详情或任务。" },
      { component: "AppShell", when: "需要完整产品外壳和移动端抽屉管理。" },
    ],
    anatomy: [
      { part: "Header", purpose: "工作区名称或切换器。" },
      { part: "Content", purpose: "承载 NavMenu 或上下文工具。" },
      { part: "Footer", purpose: "账户、设置或辅助工具。" },
      { part: "折叠控制", purpose: "桌面端展开和收起。" },
    ],
    behavior: {
      model: "支持受控/非受控折叠和移动端开放状态，通常由 AppShell 协调。",
      states: ["expanded", "collapsed", "mobile-open", "mobile-closed"],
      events: ["onCollapsedChange", "onOpenChange"],
    },
    interaction: {
      keyboard: ["侧栏内链接和按钮保持原生键盘行为。"],
      focus: "移动抽屉需要焦点转移、循环和关闭恢复。",
    },
    content: {
      labels: ["Header 与 Footer 说明工作区和账户上下文。"],
      empty: "空侧栏不应保留无意义外壳。",
      localization: "展开、收起和移动导航名称支持本地化。",
    },
    visual: {
      sizes: ["md"],
      density: "宽度稳定，内部项继承密度。",
      responsive: "移动端由 AppShell 转为包含式抽屉。",
    },
    related: ["AppShell", "NavMenu", "PrimaryNavigation"],
    keywords: ["sidebar", "context navigation", "侧栏", "导航"],
    exampleIds: ["sidebar-expanded", "sidebar-collapsed"],
  },
];
