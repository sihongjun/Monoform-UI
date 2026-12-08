export type ComponentMaturity = "stable" | "beta" | "experimental";
export type ComponentCategory =
  | "foundation"
  | "actions"
  | "forms"
  | "navigation"
  | "layers-feedback"
  | "data"
  | "charts"
  | "ai"
  | "effects"
  | "patterns"
  | "utilities";
export type ComponentKind = "component" | "pattern" | "effect" | "hook" | "utility";

export interface ComponentCatalogEntry {
  name: string;
  category: ComponentCategory;
  maturity: ComponentMaturity;
  kind: ComponentKind;
  controlled: string;
  keyboard: string;
  accessibility: string;
  fallback: string;
  compatibility: string;
}

export interface ComponentCatalogCategory {
  id: ComponentCategory;
  label: string;
  description: string;
}

export const componentCategories: ComponentCatalogCategory[] = [
  {
    id: "foundation",
    label: "基础 Foundation",
    description: "主题、语言、排版、布局、语义原语与页面基础。",
  },
  {
    id: "actions",
    label: "操作与展示 Actions & Display",
    description: "高频操作、状态、身份、卡片和基础内容展示。",
  },
  {
    id: "forms",
    label: "输入与表单 Forms",
    description: "文本、选择、日期、上传和字段关系。",
  },
  {
    id: "navigation",
    label: "导航 Navigation",
    description: "页面层级、产品导航、分页、步骤和命令入口。",
  },
  {
    id: "layers-feedback",
    label: "浮层与反馈 Layers & Feedback",
    description: "模态、非模态浮层、加载、错误和空状态。",
  },
  {
    id: "data",
    label: "数据 Data",
    description: "表格、筛选、列设置、保存视图和层级数据。",
  },
  {
    id: "charts",
    label: "数据图表 Charts",
    description: "趋势、比较、构成、配额和后台分析图表。",
  },
  {
    id: "ai",
    label: "AI 与 Agent",
    description: "智能体输入、消息、推理、工具调用和引用。",
  },
  {
    id: "effects",
    label: "视觉动效 Visual Effects",
    description: "边框、状态球、语音、金属和图像生成效果。",
  },
  {
    id: "patterns",
    label: "页面模式 Patterns",
    description: "应用外壳、页面头部和可复用业务组合。",
  },
  {
    id: "utilities",
    label: "工具与内部原语 Utilities",
    description: "公开 Hook、Portal、视觉隐藏和样式合并工具。",
  },
];

const categoryGuidance: Record<
  ComponentCategory,
  Omit<ComponentCatalogEntry, "name" | "category" | "maturity" | "kind">
> = {
  foundation: {
    controlled: "无业务状态；主题、语言与密度由 Provider 管理",
    keyboard: "遵循宿主元素的键盘语义",
    accessibility: "语义 HTML、中文默认文案与显式属性覆盖",
    fallback: "SSR 安全",
    compatibility: "React 18.2+ / 19，明暗主题，zh-CN / en-US",
  },
  actions: {
    controlled: "交互状态优先支持 value/defaultValue/onValueChange",
    keyboard: "Enter、Space、方向键按组件语义执行",
    accessibility: "可访问名称默认可本地化，显式 aria-label 优先",
    fallback: "无外部渲染依赖",
    compatibility: "React 18.2+ / 19，明暗主题",
  },
  forms: {
    controlled: "支持受控和非受控值；Field 负责标签、帮助和错误关系",
    keyboard: "原生表单键盘行为，组合控件遵循 WAI-ARIA 模式",
    accessibility: "label、description、error 与 aria-invalid 自动关联",
    fallback: "无外部渲染依赖",
    compatibility: "React 18.2+ / 19，明暗主题，本地化日期",
  },
  navigation: {
    controlled: "导航选择由 activeId/page/value 或宿主路由控制",
    keyboard: "Tab、Enter、Space、Escape 和方向键按导航模式执行",
    accessibility: "导航地标、当前项、展开与焦点关系",
    fallback: "SSR 安全，移动端提供替代导航",
    compatibility: "React 18.2+ / 19，桌面与移动端",
  },
  "layers-feedback": {
    controlled: "打开、关闭和反馈状态由 Radix 契约控制",
    keyboard: "Escape、焦点循环、焦点恢复与列表方向键",
    accessibility: "标题、描述、状态播报和关闭操作均具名称",
    fallback: "Portal 与 SSR 基础兼容",
    compatibility: "React 18.2+ / 19，Radix Primitives",
  },
  data: {
    controlled: "当前以客户端表格状态为主；服务端受控模式仍在 Beta",
    keyboard: "搜索、排序、选择和行操作支持键盘；网格导航待补齐",
    accessibility: "表格结构、行选择与工具栏均有名称",
    fallback: "移动端转为卡片和详情视图",
    compatibility: "React 18.2+ / 19；DataGrid 标记 Beta",
  },
  charts: {
    controlled: "数据、尺寸、格式化和状态由调用方控制",
    keyboard: "图表区域支持方向键浏览数据点，Esc 关闭 Tooltip",
    accessibility: "可访问摘要与隐藏数据表覆盖图表数据",
    fallback: "空数据、加载和缺失值均有稳定状态",
    compatibility: "Beta；SVG、ResizeObserver 与 Intl",
  },
  ai: {
    controlled: "文本、模型、参数、消息和推理状态支持受控接口",
    keyboard: "Enter、Shift+Enter、Escape 与列表方向键",
    accessibility: "角色、流式播报、工具状态和引用关系可读",
    fallback: "流式或工具失败状态必须有明确反馈",
    compatibility: "React 18.2+ / 19；Agent API 标记 Beta",
  },
  effects: {
    controlled: "动画状态通过 props、ref 和阶段回调控制",
    keyboard: "效果装饰本身不增加额外键盘操作",
    accessibility: "装饰画布隐藏，状态名称与动态提示可本地化",
    fallback: "WebGL 不可用或 Reduced Motion 时提供静态替代",
    compatibility: "Experimental；第三方 MIT 包，浏览器能力依赖",
  },
  patterns: {
    controlled: "外壳、侧栏和页面状态的组合由应用控制",
    keyboard: "继承 Navigation 与 Layer 组件的键盘契约",
    accessibility: "主内容地标、跳转链接和页面标题层级",
    fallback: "移动端切换为紧凑布局或抽屉",
    compatibility: "Beta；React 18.2+ / 19",
  },
  utilities: {
    controlled: "由调用方组合，不渲染业务 UI",
    keyboard: "不直接定义键盘交互",
    accessibility: "提供语言、主题和视觉隐藏基础",
    fallback: "SSR 和禁用 JavaScript 场景保持可预测",
    compatibility: "React 18.2+ / 19",
  },
};

function entries(
  category: ComponentCategory,
  maturity: ComponentMaturity,
  kind: ComponentKind,
  names: string[],
): ComponentCatalogEntry[] {
  return names.map((name) => ({
    name,
    category,
    maturity,
    kind,
    ...categoryGuidance[category],
  }));
}

export const componentCatalog: ComponentCatalogEntry[] = [
  ...entries("foundation", "stable", "component", [
    "ThemeProvider",
    "LocaleProvider",
    "Stack",
    "Grid",
    "Container",
    "Prose",
    "Text",
    "Heading",
    "Link",
    "Icon",
    "Separator",
    "AspectRatio",
    "Code",
    "Kbd",
  ]),
  ...entries("foundation", "beta", "component", ["Backdrop", "Surface", "MediaBackdrop"]),
  ...entries("actions", "stable", "component", [
    "Button",
    "IconButton",
    "SegmentedControl",
    "Badge",
    "Tag",
    "Avatar",
    "AvatarGroup",
    "StatusDot",
    "CheckList",
    "Card",
    "DescriptionList",
    "List",
    "Table",
  ]),
  ...entries("forms", "stable", "component", [
    "Field",
    "Input",
    "Textarea",
    "SearchInput",
    "PasswordInput",
    "NumberInput",
    "InputGroup",
    "Checkbox",
    "CheckboxGroup",
    "Switch",
    "RadioGroup",
    "Slider",
    "RangeSlider",
    "Select",
    "TagInput",
    "Calendar",
    "DatePicker",
    "DateRangePicker",
    "Upload",
    "FileInput",
  ]),
  ...entries("forms", "beta", "component", [
    "Combobox",
    "MultiSelect",
    "Autocomplete",
    "TreeSelect",
    "PeoplePicker",
  ]),
  ...entries("navigation", "stable", "component", [
    "Tabs",
    "Breadcrumb",
    "PageBreadcrumb",
    "Pagination",
    "Stepper",
    "Toolbar",
    "SkipLink",
  ]),
  ...entries("navigation", "beta", "component", [
    "Sidebar",
    "PrimaryNavigation",
    "NavMenu",
    "NavigationMenu",
    "CommandPalette",
  ]),
  ...entries("layers-feedback", "stable", "component", [
    "Dialog",
    "AlertDialog",
    "Drawer",
    "Popover",
    "HoverCard",
    "Tooltip",
    "DropdownMenu",
    "ContextMenu",
    "Toast",
    "Alert",
    "Progress",
    "Spinner",
    "Skeleton",
    "EmptyState",
  ]),
  ...entries("layers-feedback", "beta", "component", ["StatusToastStack"]),
  ...entries("data", "beta", "component", [
    "DataGrid",
    "FilterBuilder",
    "ColumnSettings",
    "SavedViews",
    "BulkActionBar",
    "TreeView",
    "Timeline",
    "MediaGrid",
    "DocumentList",
  ]),
  ...entries("charts", "beta", "component", [
    "Sparkline",
    "LineChart",
    "BarChart",
    "DonutChart",
    "RadialGauge",
  ]),
  ...entries("ai", "beta", "component", [
    "AIStatusOrb",
    "AIStatusPill",
    "StreamingText",
    "AgentInput",
    "AICreationInput",
    "ClarificationPrompt",
    "ApprovalRequest",
    "PlanReview",
    "ModelSelector",
    "ContextMeter",
    "ChatThread",
    "ChatMessage",
    "MessageActions",
    "ReasoningPanel",
    "ToolCall",
    "ToolResult",
    "Citation",
    "AttachmentList",
    "SuggestionList",
    "RunOverview",
    "TraceViewer",
    "EvaluationSummary",
  ]),
  ...entries("effects", "experimental", "effect", [
    "BorderBeam",
    "ThinkingOrb",
    "VoiceBeam",
    "VoiceRing",
    "BotAvatar",
    "MetalFx",
    "MetalText",
    "MetalBadge",
    "ImageGeneration",
    "ThinkingOrbStatus",
  ]),
  ...entries("patterns", "beta", "pattern", ["AppShell", "PageHeader"]),
  ...entries("utilities", "stable", "component", [
    "ThemePortal",
    "VisuallyHidden",
    "VisuallyHiddenText",
  ]),
  ...entries("utilities", "stable", "hook", [
    "useTheme",
    "useLocale",
    "useControllableState",
    "useMicrophone",
    "useVoiceRingMicrophone",
    "useAppShell",
    "useOptionalAppShell",
    "useMetalBend",
    "useMetalTextReflection",
  ]),
  ...entries("utilities", "stable", "utility", [
    "cn",
    "zhCNMessages",
    "enUSMessages",
    "aiStatusLabels",
  ]),
];

export const componentCatalogByCategory = componentCategories.map((category) => ({
  ...category,
  components: componentCatalog.filter((component) => component.category === category.id),
}));
