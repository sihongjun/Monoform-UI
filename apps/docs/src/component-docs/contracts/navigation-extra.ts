import type { ComponentDocContract } from "./schema";

export const extraNavigationContracts: ComponentDocContract[] = [
  {
    name: "Stepper",
    level: "reference",
    definition: "表达多步骤流程的当前步骤、完成状态和可选跳转。",
    useWhen: ["用户需要理解流程位置并逐步完成多个阶段。"],
    avoidWhen: ["步骤只是静态说明或可以任意并行完成时。"],
    alternatives: [{ component: "Progress", when: "只需要完成比例。" }],
    anatomy: [
      { part: "Step item", purpose: "显示步骤名称和状态。" },
      { part: "Connector", purpose: "表达流程顺序。" },
    ],
    behavior: {
      model: "current 控制当前步骤，onStepClick 控制是否允许跳转。",
      states: ["complete", "current", "upcoming", "disabled"],
    },
    interaction: {
      keyboard: ["可跳转步骤使用按钮键盘语义。"],
      focus: "禁用步骤不可聚焦，当前步骤保持可见状态。",
    },
    related: ["Tabs", "Progress"],
    keywords: ["stepper", "steps", "wizard", "步骤", "流程"],
    exampleIds: ["stepper-default"],
  },
  {
    name: "Toolbar",
    level: "reference",
    definition: "把同一任务的命令和控件组织成紧凑工具行。",
    useWhen: ["多个命令、筛选或视图操作服务于同一区域。"],
    avoidWhen: ["操作不属于同一任务或需要分组说明时。"],
    alternatives: [{ component: "Stack", when: "只是普通布局。" }],
    anatomy: [
      { part: "Toolbar", purpose: "提供 role=toolbar 和统一间距。" },
      { part: "ToolbarGroup", purpose: "组织相关操作。" },
      { part: "Separator", purpose: "分隔操作组。" },
    ],
    behavior: {
      model: "组合式容器，不维护操作状态。",
      states: ["default"],
    },
    interaction: {
      keyboard: ["内部控件保留自身键盘行为。"],
      focus: "同排控件必须保持相同外框高度和中心线。",
    },
    related: ["Button", "IconButton", "SegmentedControl"],
    keywords: ["toolbar", "actions", "commands", "工具栏", "操作组"],
    exampleIds: ["toolbar-default"],
  },
  {
    name: "SkipLink",
    level: "reference",
    definition: "允许键盘用户跳过重复导航，直接进入主要内容。",
    useWhen: ["页面包含较长的全局导航或重复页面框架。"],
    avoidWhen: ["页面没有可跳过的重复导航时。"],
    alternatives: [],
    anatomy: [{ part: "Skip anchor", purpose: "链接到主内容目标。" }],
    behavior: {
      model: "默认视觉隐藏，键盘聚焦时显示并跳转。",
      states: ["hidden", "focused"],
    },
    interaction: {
      keyboard: ["Tab 首次进入页面时出现。"],
      focus: "聚焦时可见，激活后移动到主内容。",
    },
    related: ["AppShell"],
    keywords: ["skip link", "accessibility", "main content", "跳转", "主内容"],
    exampleIds: ["skip-link-default"],
  },
  {
    name: "PrimaryNavigation",
    level: "reference",
    definition: "在无顶部栏工作区中提供 64px 图标一级导航栏。",
    useWhen: ["产品需要稳定的一级工作区切换，并希望保留更多内容空间。"],
    avoidWhen: ["一级栏目需要完整文字或层级菜单时。"],
    alternatives: [
      { component: "NavigationMenu", when: "需要顶部全局导航。" },
      { component: "Sidebar", when: "导航需要完整文字和二级栏目。" },
    ],
    anatomy: [
      { part: "Icon item", purpose: "表达一级工作区。" },
      { part: "Header/footer", purpose: "品牌和账户区域。" },
    ],
    behavior: {
      model: "activeId 和 onItemSelect 控制当前栏目，移动端可打开二级抽屉。",
      states: ["default", "active", "disabled", "mobile"],
    },
    interaction: {
      keyboard: ["图标项使用按钮或链接语义。"],
      focus: "可读名称和 tooltip 补偿图标含义。",
    },
    related: ["AppShell", "Sidebar", "Tooltip"],
    keywords: ["primary navigation", "rail", "workspace", "一级导航", "图标栏"],
    exampleIds: ["primary-navigation-default"],
  },
  {
    name: "NavigationMenu",
    level: "reference",
    definition: "承载产品顶部全局导航、一级栏目和可选飞出菜单。",
    useWhen: ["页面外壳需要全局产品导航。"],
    avoidWhen: ["导航属于上下文的二级栏目或表单选择时。"],
    alternatives: [
      { component: "PrimaryNavigation", when: "无顶部栏布局需要图标一级导航。" },
      { component: "NavMenu", when: "需要上下文侧栏。" },
    ],
    anatomy: [
      { part: "Top-level item", purpose: "打开链接或飞出菜单。" },
      { part: "Flyout", purpose: "承载子栏目。" },
    ],
    behavior: {
      model: "当前项和飞出菜单由 items 与 activeId 控制。",
      states: ["default", "active", "open", "disabled"],
    },
    interaction: {
      keyboard: ["方向键和 Enter 导航；Escape 关闭飞出菜单。"],
      focus: "保持菜单焦点循环和触发器恢复。",
    },
    related: ["PrimaryNavigation", "NavMenu", "CommandPalette"],
    keywords: ["navigation menu", "global nav", "top nav", "全局导航", "顶部导航"],
    exampleIds: ["navigation-menu-default"],
  },
  {
    name: "CommandPalette",
    level: "reference",
    definition: "通过快捷键或触发器打开可搜索命令入口。",
    useWhen: ["产品存在大量页面或命令，需要键盘快速访问。"],
    avoidWhen: ["只有少量固定导航或普通搜索时。"],
    alternatives: [
      { component: "NavigationMenu", when: "命令应长期可见。" },
      { component: "SearchInput", when: "只搜索当前集合。" },
    ],
    anatomy: [
      { part: "Trigger", purpose: "打开命令面板。" },
      { part: "Search", purpose: "过滤命令。" },
      { part: "Command list", purpose: "分组展示命令。" },
    ],
    behavior: {
      model: "支持 ⌘K 打开、过滤、键盘选择、异步执行和错误回调。",
      states: ["closed", "open", "searching", "loading", "error"],
    },
    interaction: {
      keyboard: [
        "⌘K/Ctrl+K 打开，方向键移动，Enter 执行，Escape 关闭。",
        "命令选项不进入 Tab 顺序，由输入框通过 aria-activedescendant 表达当前选项。",
      ],
      focus: "打开时进入搜索；关闭后恢复到触发器或打开前的焦点元素。",
    },
    related: ["NavigationMenu", "SearchInput"],
    keywords: ["command palette", "cmd k", "commands", "命令面板", "快捷命令"],
    exampleIds: ["command-palette-default"],
  },
];
