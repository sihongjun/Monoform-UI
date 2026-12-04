import type { ComponentDocContract } from "./schema";

export const patternComponentContracts: ComponentDocContract[] = [
  {
    name: "AppShell",
    level: "reference",
    definition: "组合全局头部或一级图标栏、上下文侧栏和主内容区域。",
    useWhen: ["需要稳定产品外壳、移动侧栏和主内容跳转。"],
    avoidWhen: ["页面只是独立文档、预览或嵌入小部件时。"],
    alternatives: [{ component: "Sidebar", when: "只需要局部侧栏容器。" }],
    anatomy: [
      { part: "Header/primary rail", purpose: "全局导航或一级栏目。" },
      { part: "Sidebar", purpose: "上下文导航。" },
      { part: "Main", purpose: "承载页面主内容。" },
      { part: "Mobile backdrop", purpose: "隔离移动侧栏。" },
    ],
    behavior: {
      model: "协调侧栏折叠、移动抽屉、主内容和跳过链接。",
      states: ["classic", "three-column", "sidebar-open", "sidebar-collapsed"],
    },
    interaction: {
      keyboard: ["提供 skip link；移动抽屉管理焦点循环和 Escape。"],
      focus: "关闭抽屉后恢复到触发布局。",
    },
    related: ["PrimaryNavigation", "Sidebar", "PageHeader"],
    keywords: ["app shell", "layout", "sidebar", "应用外壳", "布局"],
    exampleIds: ["app-shell-classic", "app-shell-three-column"],
  },
  {
    name: "PageHeader",
    level: "reference",
    definition: "统一页面标题、路径、说明、状态和页面级操作。",
    useWhen: ["页面需要标准上下文和主操作区域。"],
    avoidWhen: ["页面没有独立标题或只是嵌入式组件预览时。"],
    alternatives: [{ component: "Card", when: "内容是区块而非页面级上下文。" }],
    anatomy: [
      { part: "Breadcrumbs", purpose: "页面路径。" },
      { part: "Title", purpose: "页面主标题。" },
      { part: "Description/status", purpose: "说明当前状态。" },
      { part: "Actions", purpose: "页面级操作。" },
    ],
    behavior: {
      model: "由 slots 组合页面上下文，不维护业务状态。",
      states: ["default", "with-breadcrumbs", "with-status", "with-actions"],
    },
    interaction: {
      keyboard: ["内部链接和按钮保留自身行为。"],
      focus: "标题不自动聚焦，操作按 DOM 顺序进入焦点。",
    },
    related: ["PageBreadcrumb", "AppShell"],
    content: {
      labels: [
        "标题承担页面上下文，说明文字不是默认槽位。",
        "只有标题存在业务歧义或需要说明风险、权限、限制时才提供 description。",
      ],
      localization: "标题、说明、状态和操作文案由产品提供。",
    },
    visual: {
      density: "面包屑、标题区和描述使用 16/8px 语义间距；紧凑模式使用 12/8px。",
      responsive:
        "操作在窄屏换行；PageHeader 与首个内容区块保持 32px 标准间距或 24px 紧凑间距。",
    },
    keywords: ["page header", "title", "status", "页面头部", "标题"],
    exampleIds: ["page-header-default"],
  },
];
