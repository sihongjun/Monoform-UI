import { useCallback, useRef, useState } from "react";
import {
  AIStatusOrb,
  AIStatusPill,
  AICreationInput,
  AgentInput,
  ApprovalRequest,
  AppShell,
  AttachmentList,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Alert,
  Autocomplete,
  Avatar,
  AvatarGroup,
  Badge,
  Backdrop,
  BotAvatar,
  BorderBeam,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BulkActionBar,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  CheckboxGroup,
  ChatMessage,
  ChatThread,
  ClarificationPrompt,
  Citation,
  Code,
  ColumnSettings,
  Combobox,
  CommandPalette,
  ContextMeter,
  DataGrid,
  DatePicker,
  DateRangePicker,
  DescriptionItem,
  DescriptionList,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DocumentList,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Field,
  FileInput,
  FilterBuilder,
  Grid,
  Heading,
  IconButton,
  ImageGeneration,
  Input,
  InputGroup,
  Kbd,
  List as DataList,
  MediaGrid,
  MessageActions,
  ModelSelector,
  PlanReview,
  MultiSelect,
  MetalBadge,
  MetalFx,
  MetalText,
  NumberInput,
  NavMenu,
  NavigationMenu,
  Pagination,
  PageBreadcrumb,
  PageHeader,
  PasswordInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PrimaryNavigation,
  Progress,
  RadioGroup,
  RadioGroupItem,
  RangeSlider,
  ReasoningPanel,
  SearchInput,
  SavedViews,
  SegmentedControl,
  Sidebar,
  Select,
  Separator,
  SkipLink,
  Skeleton,
  Slider,
  Stack,
  StatusDot,
  StatusToastStack,
  Stepper,
  StreamingText,
  SuggestionList,
  Surface,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  TagInput,
  Table,
  Text,
  Textarea,
  ThinkingOrb,
  ThinkingOrbStatus,
  Timeline,
  Toast,
  ToastClose,
  ToastDescription,
  ToastTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  ToolCall,
  ToolResult,
  TreeSelect,
  TreeView,
  Upload,
  VisuallyHidden,
  VoiceBeam,
  VoiceRing,
  useTheme,
  type AIStatus,
  type AgentInputBeamState,
  type AgentInputParameter,
  type BackgroundIntensity,
  type BackgroundMotion,
  type BackgroundPreset,
  type BotAvatarType,
  type ColorScheme,
  type DataGridColumn,
  type DataGridState,
  type DocumentListLayout,
  type ImageGenerationHandle,
  type ImageGenerationPhase,
  type ImageGenerationPreset,
  type MediaGridLayout,
  type NavMenuGroup,
  type OrbState,
  type PrimaryNavigationItem,
  type SavedView,
  type SurfacePreset,
  type TreeNode,
  type VoiceOrbEmotion,
} from "@monoform-ui/react";
import {
  BarChart,
  DonutChart,
  LineChart,
  RadialGauge,
  Sparkline,
  type ChartSeries,
} from "@monoform-ui/react/charts";
import { componentCatalog, componentCatalogByCategory } from "@monoform-ui/react/catalog";
import {
  getComponentDocContract,
  getDocumentationCoverage,
} from "./component-docs/contracts";
import { AIWorkspaceRecipes } from "./AIWorkspaceRecipes";
import { SaaSWorkspaceRecipes } from "./SaaSWorkspaceRecipes";
import { docsAsset } from "./docs-asset";
import {
  ArrowRight,
  Blocks,
  Box,
  Braces,
  Check,
  Command,
  Component,
  Copy,
  Ellipsis,
  Layers3,
  Moon,
  Orbit,
  PanelRight,
  Play,
  SearchX,
  Settings2,
  ShieldAlert,
  Sun,
  WandSparkles,
} from "lucide-react";

const states: AIStatus[] = [
  "thinking",
  "searching",
  "listening",
  "solving",
  "speaking",
  "error",
];
const aiStateLabels: Record<AIStatus, string> = {
  thinking: "思考",
  searching: "搜索",
  listening: "聆听",
  solving: "处理",
  speaking: "回答",
  error: "异常",
};

const imagePhaseLabels: Record<ImageGenerationPhase, string> = {
  loading: "加载中",
  revealing: "正在揭示",
  visible: "图像已显示",
  hiding: "正在消失",
  regenerating: "正在重新生成",
  idle: "等待播放",
  fallback: "静态预览",
  "reduced-motion": "静态预览",
};

const imagePresetOptions: Array<{
  value: ImageGenerationPreset;
  label: string;
}> = [
  { value: "pixels-organic", label: "Organic" },
  { value: "pixels-mechanic", label: "Mechanic" },
  { value: "sweep-gradient", label: "Sweep" },
];

const thinkingOrbStates: Array<{ state: OrbState; label: string }> = [
  { state: "working", label: "工作" },
  { state: "searching", label: "搜索" },
  { state: "solving", label: "求解" },
  { state: "listening", label: "聆听" },
  { state: "connecting", label: "连接" },
  { state: "weaving", label: "规划" },
  { state: "composing", label: "生成" },
  { state: "breathing", label: "思考" },
  { state: "shaping", label: "塑形" },
];

const thinkingOrbSizes = [
  { size: 64, label: "头像", note: "聊天与生成状态" },
  { size: 32, label: "紧凑", note: "工具栏与步骤行" },
  { size: 20, label: "行内", note: "文字旁的状态提示" },
] as const;

const thinkingOrbStatusExamples: Array<{
  state: OrbState;
  size: 32 | 20;
  elapsed?: string;
}> = [
  { state: "working", size: 32, elapsed: "8 秒" },
  { state: "searching", size: 32 },
  { state: "connecting", size: 32 },
  { state: "composing", size: 20 },
  { state: "listening", size: 20 },
];

const backgroundPresets: Array<{ value: BackgroundPreset; label: string }> = [
  { value: "none", label: "画布" },
  { value: "ambient", label: "环境光" },
  { value: "grid", label: "微网格" },
  { value: "grain", label: "颗粒" },
];

const backgroundMotions: Array<{ value: BackgroundMotion; label: string }> = [
  { value: "static", label: "静态" },
  { value: "drift", label: "缓慢漂移" },
];

const surfacePresets: SurfacePreset[] = ["plain", "raised", "glass"];

const botAvatarTypes: Array<{ type: BotAvatarType; label: string }> = [
  { type: "clover", label: "四叶草" },
  { type: "flower", label: "花朵" },
  { type: "star", label: "星星" },
  { type: "ghost", label: "幽灵" },
  { type: "mech", label: "机械体" },
  { type: "circle", label: "圆形" },
  { type: "hexagon", label: "六边形" },
  { type: "square", label: "方形" },
];

const voiceRingMoods: Array<{
  emotion: VoiceOrbEmotion | null;
  label: string;
  description: string;
}> = [
  { emotion: null, label: "中性光谱", description: "未检测到情绪" },
  { emotion: "positive", label: "积极", description: "黄绿至绿色" },
  { emotion: "calm", label: "冷静", description: "青蓝至蓝色" },
  { emotion: "negative", label: "消极", description: "橙红至玫红" },
];

const agentModels = [
  { value: "gpt-5", label: "GPT-5", description: "通用推理与工具调用" },
  { value: "deepseek", label: "DeepSeek V4", description: "长上下文与代码执行" },
  { value: "claude", label: "Claude Sonnet", description: "写作与复杂分析" },
  { value: "local", label: "本地模型", description: "数据不会离开当前设备" },
];

const aiCreationModels = [
  { value: "seedream-pro", label: "Seedream 5.0 Pro", premium: true },
  { value: "seedream", label: "Seedream 5.0" },
  { value: "mono-image", label: "Mono Image" },
];

const aiCreationReferences = [
  {
    id: "subject-1",
    label: "银色探索者",
    description: "已保存的智能体主体",
  },
  {
    id: "subject-2",
    label: "产品主视觉",
    description: "品牌产品图主体",
  },
];

const agentParameters: AgentInputParameter[] = [
  {
    name: "mode",
    label: "运行模式",
    defaultValue: "agent",
    options: [
      { value: "agent", label: "智能体" },
      { value: "chat", label: "对话" },
      { value: "research", label: "深度研究" },
    ],
  },
  {
    name: "effort",
    label: "推理强度",
    defaultValue: "balanced",
    options: [
      { value: "fast", label: "快速" },
      { value: "balanced", label: "平衡" },
      { value: "deep", label: "深度" },
    ],
  },
];

const chartTrendSeries: ChartSeries[] = [
  {
    id: "requests",
    label: "请求量",
    points: [
      { x: "12-01", y: 420 },
      { x: "12-02", y: 510 },
      { x: "12-03", y: 468 },
      { x: "12-04", y: 602 },
      { x: "12-05", y: 648 },
      { x: "12-06", y: 710 },
    ],
  },
  {
    id: "errors",
    label: "错误量",
    semanticTone: "danger",
    points: [
      { x: "12-01", y: 54 },
      { x: "12-02", y: 48 },
      { x: "12-03", y: 39 },
      { x: "12-04", y: 42 },
      { x: "12-05", y: 31 },
      { x: "12-06", y: 26 },
    ],
  },
];

const chartBarSeries: ChartSeries[] = [
  {
    id: "platform",
    label: "平台团队",
    points: [
      { x: "周一", y: 38 },
      { x: "周二", y: 52 },
      { x: "周三", y: 46 },
      { x: "周四", y: 61 },
    ],
  },
  {
    id: "security",
    label: "安全团队",
    points: [
      { x: "周一", y: 22 },
      { x: "周二", y: 28 },
      { x: "周三", y: 34 },
      { x: "周四", y: 31 },
    ],
  },
];

const teamOptions = [
  { value: "platform", label: "平台团队", description: "12 名成员" },
  { value: "design", label: "设计系统", description: "6 名成员" },
  { value: "security", label: "安全团队", description: "4 名成员" },
  { value: "operations", label: "运营团队", description: "9 名成员" },
];

const channelOptions = [
  { value: "web", label: "Web 应用" },
  { value: "api", label: "公共 API" },
  { value: "cli", label: "开发者 CLI" },
  { value: "mobile", label: "移动端" },
];

const workspaceNodes: TreeNode[] = [
  {
    value: "platform",
    label: "平台",
    description: "共享运行时与存储",
    children: [
      {
        value: "runtime",
        label: "运行时",
        children: [
          { value: "workers", label: "工作进程" },
          { value: "queues", label: "任务队列" },
          { value: "schedules", label: "定时任务" },
        ],
      },
      { value: "storage", label: "存储" },
      { value: "networking", label: "网络" },
    ],
  },
  {
    value: "design",
    label: "设计",
    children: [
      { value: "tokens", label: "设计令牌" },
      { value: "patterns", label: "交互模式" },
    ],
  },
  {
    value: "security",
    label: "安全",
    disabled: true,
    description: "由安全团队管理",
  },
];

interface AgentRunRow {
  id: string;
  name: string;
  owner: string;
  status: "运行中" | "已完成" | "失败";
  latency: string;
  updated: string;
}

const agentColumns: Array<DataGridColumn<AgentRunRow>> = [
  {
    accessorKey: "name",
    header: "任务",
    size: 180,
    meta: { label: "任务", mobilePriority: 1 },
    cell: ({ row }) => (
      <strong style={{ color: "var(--mf-text)", fontWeight: 500 }}>
        {row.original.name}
      </strong>
    ),
  },
  {
    accessorKey: "owner",
    header: "负责人",
    size: 130,
    meta: { label: "负责人", mobilePriority: 2 },
  },
  {
    accessorKey: "status",
    header: "状态",
    size: 120,
    meta: { label: "状态", mobilePriority: 3 },
    cell: ({ row }) => (
      <Badge
        dot
        tone={
          row.original.status === "已完成"
            ? "success"
            : row.original.status === "失败"
              ? "danger"
              : "info"
        }
      >
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "latency",
    header: "耗时",
    size: 100,
    meta: { label: "耗时", mobilePriority: 4, align: "right" },
  },
  {
    accessorKey: "updated",
    header: "更新时间",
    size: 140,
    meta: { label: "更新时间", mobilePriority: 5 },
  },
];

const agentRows: AgentRunRow[] = [
  {
    id: "run-0184",
    name: "策略复核",
    owner: "平台团队",
    status: "运行中",
    latency: "1.2 秒",
    updated: "刚刚",
  },
  {
    id: "run-0183",
    name: "代码库扫描",
    owner: "安全团队",
    status: "已完成",
    latency: "0.8 秒",
    updated: "2 分钟前",
  },
  {
    id: "run-0182",
    name: "提示词评估",
    owner: "设计团队",
    status: "失败",
    latency: "3.4 秒",
    updated: "8 分钟前",
  },
  {
    id: "run-0181",
    name: "知识库同步",
    owner: "平台团队",
    status: "已完成",
    latency: "1.0 秒",
    updated: "12 分钟前",
  },
  {
    id: "run-0180",
    name: "权限审计",
    owner: "安全团队",
    status: "运行中",
    latency: "2.1 秒",
    updated: "18 分钟前",
  },
  {
    id: "run-0179",
    name: "用量汇总",
    owner: "运营团队",
    status: "已完成",
    latency: "0.9 秒",
    updated: "26 分钟前",
  },
  {
    id: "run-0178",
    name: "设计令牌差异",
    owner: "设计团队",
    status: "已完成",
    latency: "1.4 秒",
    updated: "31 分钟前",
  },
  {
    id: "run-0177",
    name: "服务商故障转移",
    owner: "平台团队",
    status: "运行中",
    latency: "1.8 秒",
    updated: "42 分钟前",
  },
  {
    id: "run-0176",
    name: "敏感文件扫描",
    owner: "安全团队",
    status: "失败",
    latency: "4.2 秒",
    updated: "1 小时前",
  },
  {
    id: "run-0175",
    name: "每日对账",
    owner: "运营团队",
    status: "已完成",
    latency: "1.1 秒",
    updated: "2 小时前",
  },
  {
    id: "run-0174",
    name: "上下文压缩",
    owner: "平台团队",
    status: "已完成",
    latency: "0.7 秒",
    updated: "3 小时前",
  },
  {
    id: "run-0173",
    name: "引用覆盖率",
    owner: "设计团队",
    status: "运行中",
    latency: "1.5 秒",
    updated: "4 小时前",
  },
];

const gridSavedViews: SavedView[] = [
  {
    id: "all",
    name: "全部运行",
    description: "最近 6 小时",
    shared: true,
  },
  {
    id: "failures",
    name: "失败运行",
    description: "只显示失败任务",
    shared: true,
  },
  {
    id: "platform",
    name: "平台团队",
    description: "按负责人筛选",
  },
  {
    id: "grouped",
    name: "按负责人分组",
    description: "团队视图",
  },
];

const defaultServerGridState: DataGridState = {
  sorting: [],
  columnFilters: [],
  globalFilter: "",
  columnVisibility: {},
  rowSelection: {},
  columnPinning: { left: [], right: [] },
  pagination: { pageIndex: 0, pageSize: 6 },
  grouping: [],
  expanded: {},
};

const gridSavedViewState: Record<string, DataGridState> = {
  all: defaultServerGridState,
  failures: {
    ...defaultServerGridState,
    globalFilter: "失败",
    sorting: [{ id: "latency", desc: true }],
  },
  platform: {
    ...defaultServerGridState,
    globalFilter: "平台团队",
    sorting: [{ id: "updated", desc: false }],
  },
  grouped: {
    ...defaultServerGridState,
    grouping: ["owner"],
    expanded: {},
  },
};

const mediaCollectionItems = [
  {
    id: "workspace",
    src: docsAsset("media-backdrop-product.webp"),
    alt: "Monoform 产品工作区",
    title: "运营工作区",
    description: "组件目录与三栏应用外壳",
    meta: "产品界面 · 1280 × 800",
    href: "#data-workbench",
  },
  {
    id: "orbit",
    src: docsAsset("image-orbit.svg"),
    alt: "轨道式智能体视觉",
    title: "轨道智能体",
    description: "适合展示运行状态和搜索动效",
    meta: "视觉素材 · 方形",
    badge: <Badge tone="info">AI</Badge>,
  },
  {
    id: "structure",
    src: docsAsset("image-structure.svg"),
    alt: "系统结构视觉",
    title: "系统结构",
    description: "用于表达工作流和工具链路",
    meta: "视觉素材 · 横向",
  },
  {
    id: "workspace-wide",
    src: docsAsset("media-backdrop-product.webp"),
    alt: "产品工作区宽幅预览",
    title: "发布预览",
    description: "沿用真实产品截图作为素材来源",
    meta: "产品界面 · 最新版本",
  },
  {
    id: "orbit-detail",
    src: docsAsset("image-orbit.svg"),
    alt: "轨道智能体细节",
    title: "运行状态细节",
    description: "瀑布流根据真实卡片高度分配",
    meta: "视觉素材 · 细节",
  },
];

const documentCollectionItems = [
  {
    id: "policy",
    title: "运行策略与重试规则.md",
    description: "生产环境执行、超时与自动重试策略",
    fileType: "Markdown",
    size: "18 KB",
    updatedAt: "今天 10:24",
    owner: "平台团队",
    tags: (
      <>
        <Tag>策略</Tag>
        <Tag>生产</Tag>
      </>
    ),
    href: "#data-workbench",
  },
  {
    id: "report",
    title: "季度运行分析.pdf",
    description: "智能体成功率、工具耗时与失败聚类",
    fileType: "PDF",
    size: "2.4 MB",
    updatedAt: "昨天",
    owner: "运营团队",
    status: <Badge tone="success">已发布</Badge>,
  },
  {
    id: "schema",
    title: "tool-result.schema.json",
    description: "工具结果与引用数据的结构定义",
    fileType: "JSON",
    size: "6 KB",
    updatedAt: "11 月 16 日",
    owner: "设计系统",
    status: <Badge tone="info">共享</Badge>,
  },
];

const sidebarGroups: NavMenuGroup[] = [
  {
    id: "foundation",
    label: "基础 Foundation",
    items: [
      { id: "overview", label: "概览", href: "#overview" },
      { id: "catalog", label: "组件目录", href: "#catalog" },
      { id: "theme", label: "主题", href: "#theme" },
      { id: "typography", label: "排版", href: "#typography" },
      { id: "layout", label: "布局", href: "#layout" },
      { id: "backgrounds", label: "背景与表面", href: "#backgrounds" },
    ],
  },
  {
    id: "actions",
    label: "操作与展示",
    items: [{ id: "actions", label: "操作与状态", href: "#actions" }],
  },
  {
    id: "forms",
    label: "输入与表单",
    items: [
      { id: "forms", label: "输入与字段", href: "#forms" },
      { id: "selection", label: "选择控件", href: "#selection" },
    ],
  },
  {
    id: "navigation",
    label: "导航",
    items: [{ id: "navigation", label: "导航与页面结构", href: "#navigation" }],
  },
  {
    id: "layers",
    label: "浮层与反馈",
    items: [
      { id: "overlays", label: "浮层", href: "#overlays" },
      { id: "feedback", label: "反馈", href: "#feedback" },
    ],
  },
  {
    id: "data",
    label: "数据",
    items: [
      { id: "data-grid", label: "数据表格", href: "#data-grid" },
      { id: "data-workbench", label: "数据工作台", href: "#data-workbench" },
    ],
  },
  {
    id: "charts",
    label: "数据图表",
    items: [{ id: "charts", label: "图表概览", href: "#charts" }],
  },
  {
    id: "ai",
    label: "AI 与 Agent",
    items: [
      { id: "ai-status", label: "AI 状态", href: "#ai-status" },
      { id: "agent-input", label: "Agent 输入", href: "#agent-input" },
      { id: "creation-input", label: "AI 创作输入", href: "#creation-input" },
      { id: "agent-conversation", label: "Agent 会话", href: "#agent-conversation" },
      { id: "ai-recipes", label: "AI 页面配方", href: "#ai-recipes" },
    ],
  },
  {
    id: "saas",
    label: "SaaS 页面",
    items: [{ id: "saas-recipes", label: "SaaS 页面配方", href: "#saas-recipes" }],
  },
  {
    id: "effects",
    label: "视觉动效",
    items: [
      { id: "motion-effects", label: "动态效果", href: "#motion-effects" },
      { id: "image-effects", label: "图像效果", href: "#image-effects" },
    ],
  },
  {
    id: "patterns",
    label: "页面模式",
    items: [{ id: "patterns", label: "应用外壳", href: "#patterns" }],
  },
];

const primaryNavigationItems: PrimaryNavigationItem[] = [
  {
    id: "workspace",
    label: "工作区",
    icon: <Blocks size={18} aria-hidden="true" />,
  },
  {
    id: "data",
    label: "数据",
    icon: <Layers3 size={18} aria-hidden="true" />,
  },
  {
    id: "settings",
    label: "设置",
    icon: <Settings2 size={18} aria-hidden="true" />,
  },
];

const colorSchemeOptions: Array<{ value: ColorScheme; label: string }> = [
  { value: "ember", label: "Ember 橙" },
  { value: "cobalt", label: "Cobalt 蓝" },
  { value: "jade", label: "Jade 绿" },
  { value: "magenta", label: "Magenta 洋红" },
  { value: "olive", label: "Olive 橄榄" },
];

const globalNavigation = [
  {
    id: "docs",
    label: "文档",
    active: true,
    children: [
      { id: "overview", label: "概览", href: "#overview" },
      { id: "theme", label: "主题", href: "#theme" },
      { id: "typography", label: "排版", href: "#typography" },
      { id: "layout", label: "布局", href: "#layout" },
      { id: "backgrounds", label: "背景与表面", href: "#backgrounds" },
    ],
  },
  {
    id: "components",
    label: "分类",
    children: [
      { id: "catalog", label: "组件目录", href: "#catalog" },
      { id: "forms", label: "输入与表单", href: "#forms" },
      { id: "data", label: "数据", href: "#data-grid" },
      { id: "ai", label: "AI 与 Agent", href: "#ai-status" },
    ],
  },
  {
    id: "effects",
    label: "动效",
    children: [
      { id: "orb", label: "Thinking Orbs", href: "#motion-effects" },
      { id: "voice", label: "Voice", href: "#motion-effects" },
      { id: "metal", label: "Metal", href: "#motion-effects" },
      { id: "image", label: "Image", href: "#image-effects" },
    ],
  },
];

const demoCommands = [
  {
    id: "agent",
    label: "打开 Agent Composer",
    description: "模型、参数、附件与发送",
    group: "页面",
    keywords: ["输入", "智能体", "composer"],
    onSelect: () => {
      window.location.hash = "agent-input";
    },
  },
  {
    id: "theme",
    label: "查看主题令牌",
    group: "页面",
    onSelect: () => {
      window.location.hash = "theme";
    },
  },
  {
    id: "data",
    label: "打开数据表格",
    group: "页面",
    onSelect: () => {
      window.location.hash = "data-grid";
    },
  },
  {
    id: "effects",
    label: "查看动态效果",
    description: "Border Beam、Thinking Orbs、Voice、Metal 与 Image",
    group: "组件",
    keywords: ["motion", "orb", "voice", "metal", "image"],
    onSelect: () => {
      window.location.hash = "motion-effects";
    },
  },
];

export function App() {
  const {
    mode,
    resolvedMode,
    density,
    colorScheme,
    setMode,
    setDensity,
    setColorScheme,
  } = useTheme();
  const [aiState, setAiState] = useState<AIStatus>("thinking");
  const [paused, setPaused] = useState(false);
  const [provider, setProvider] = useState("simulation");
  const [search, setSearch] = useState("");
  const [checked, setChecked] = useState(true);
  const [alerts, setAlerts] = useState(true);
  const [plan, setPlan] = useState("team");
  const [compactAi, setCompactAi] = useState(false);
  const [page, setPage] = useState(4);
  const [step, setStep] = useState(1);
  const [toastOpen, setToastOpen] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0.42);
  const [agentBeam, setAgentBeam] = useState<AgentInputBeamState>("md");
  const [primaryNavId, setPrimaryNavId] = useState("workspace");
  const [backgroundPreset, setBackgroundPreset] = useState<BackgroundPreset>("ambient");
  const [backgroundIntensity, setBackgroundIntensity] =
    useState<BackgroundIntensity>("medium");
  const [backgroundMotion, setBackgroundMotion] = useState<BackgroundMotion>("static");
  const [savedView, setSavedView] = useState("all");
  const [serverGridState, setServerGridState] =
    useState<DataGridState>(defaultServerGridState);
  const [mediaLayout, setMediaLayout] = useState<MediaGridLayout>("masonry");
  const [mediaItemCount, setMediaItemCount] = useState(3);
  const [documentLayout, setDocumentLayout] = useState<DocumentListLayout>("list");
  const imageGenerationRef = useRef<ImageGenerationHandle>(null);
  const [imagePreset, setImagePreset] = useState<ImageGenerationPreset>("pixels-organic");
  const [imagePhase, setImagePhase] = useState<ImageGenerationPhase>("loading");

  const isDark = resolvedMode === "dark";
  const imageIsVisible = imagePhase === "visible";
  const imageIsTransitioning =
    imagePhase === "revealing" ||
    imagePhase === "hiding" ||
    imagePhase === "regenerating";
  const catalogStats = {
    stable: componentCatalog.filter((item) => item.maturity === "stable").length,
    beta: componentCatalog.filter((item) => item.maturity === "beta").length,
    experimental: componentCatalog.filter((item) => item.maturity === "experimental")
      .length,
  };
  const documentationCoverage = getDocumentationCoverage();
  const selectGridView = (view: SavedView) => {
    setSavedView(view.id);
    const snapshot = gridSavedViewState[view.id] ?? defaultServerGridState;
    setServerGridState({
      ...snapshot,
      pagination: { ...snapshot.pagination, pageIndex: 0 },
    });
  };
  const handleGridStateChange = useCallback((next: DataGridState) => {
    setServerGridState(next);
  }, []);
  const gridSearch = serverGridState.globalFilter.trim().toLocaleLowerCase();
  let serverGridRows = agentRows.filter((row) => {
    if (
      gridSearch &&
      ![row.name, row.owner, row.status, row.latency, row.updated]
        .join(" ")
        .toLocaleLowerCase()
        .includes(gridSearch)
    ) {
      return false;
    }
    return serverGridState.columnFilters.every(({ id, value }) => {
      const rowValue = row[id as keyof AgentRunRow];
      return String(rowValue)
        .toLocaleLowerCase()
        .includes(String(value).toLocaleLowerCase());
    });
  });
  const gridSort = serverGridState.sorting[0];
  if (gridSort) {
    serverGridRows = [...serverGridRows].sort((first, second) => {
      const firstValue = String(first[gridSort.id as keyof AgentRunRow]);
      const secondValue = String(second[gridSort.id as keyof AgentRunRow]);
      return firstValue.localeCompare(secondValue, "zh-CN") * (gridSort.desc ? -1 : 1);
    });
  }
  const serverGridPage = serverGridRows.slice(
    serverGridState.pagination.pageIndex * serverGridState.pagination.pageSize,
    (serverGridState.pagination.pageIndex + 1) * serverGridState.pagination.pageSize,
  );
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredCatalogCategories = componentCatalogByCategory
    .map((category) => ({
      ...category,
      components: category.components.filter((item) => {
        if (!normalizedSearch) return true;
        const contract = getComponentDocContract(item.name);
        return [
          item.name,
          item.category,
          category.label,
          contract.definition,
          ...contract.keywords,
          ...contract.useWhen,
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(normalizedSearch);
      }),
    }))
    .filter((category) => category.components.length);
  const handleImagePhaseChange = (nextPhase: ImageGenerationPhase) => {
    setImagePhase(nextPhase);
  };
  const handleReveal = () => {
    imageGenerationRef.current?.triggerReveal({ hold: "manual" });
  };
  const handleHide = () => {
    imageGenerationRef.current?.triggerHide();
  };
  const handleRegenerate = () => {
    if (imagePhase === "visible") {
      imageGenerationRef.current?.triggerRegenerate({ durationMs: 2600 });
      return;
    }
    imageGenerationRef.current?.triggerReveal({ hold: "manual" });
  };
  let navPosition = 0;
  const orderedSidebarGroups = sidebarGroups.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      position: String(++navPosition).padStart(2, "0"),
    })),
  }));

  return (
    <div className="demo-shell">
      <SkipLink href="#demo-main" />
      <header className="demo-header">
        <a className="demo-brand" href="#overview">
          <span className="demo-brand__mark">
            <Orbit size={18} aria-hidden="true" />
          </span>
          <span>
            <strong>Monoform</strong>
            <small>UI</small>
          </span>
        </a>

        <div className="demo-header__center">
          <StatusDot tone="online" pulse />
          <span>内部 Beta 构建</span>
          <Badge>0.2.0-beta</Badge>
        </div>

        <div className="demo-header__actions">
          <Select
            className="demo-palette-control"
            aria-label="配色方案"
            value={colorScheme}
            onValueChange={(value) => setColorScheme(value as ColorScheme)}
            options={colorSchemeOptions}
          />
          <SegmentedControl
            className="demo-density-control"
            ariaLabel="组件密度"
            value={density}
            onValueChange={setDensity}
            options={[
              { value: "comfortable", label: "舒适" },
              { value: "compact", label: "紧凑" },
            ]}
          />
          <SegmentedControl
            className="demo-appearance-control"
            aria-label="外观模式"
            value={resolvedMode}
            onValueChange={(mode) => setMode(mode)}
            options={[
              {
                value: "light",
                label: (
                  <>
                    <Sun size={14} aria-hidden="true" />
                    <VisuallyHidden>浅色</VisuallyHidden>
                  </>
                ),
              },
              {
                value: "dark",
                label: (
                  <>
                    <Moon size={14} aria-hidden="true" />
                    <VisuallyHidden>深色</VisuallyHidden>
                  </>
                ),
              },
            ]}
          />
        </div>
      </header>

      <div className="demo-layout">
        {/* component-exception: documentation shell uses a local persistent aside. */}
        <aside className="demo-sidebar" aria-label="文档导航">
          <div className="demo-sidebar__top">
            <div className="demo-search">
              <SearchInput
                value={search}
                onValueChange={setSearch}
                placeholder="查找组件"
                aria-label="查找组件"
              />
              <span className="demo-shortcut">
                <Command size={10} aria-hidden="true" /> K
              </span>
            </div>
          </div>

          {/* component-exception: documentation sidebar groups anchors outside product routing. */}
          <nav className="demo-nav">
            {orderedSidebarGroups.map((group) => (
              <div className="demo-nav__group" key={group.id}>
                <span className="demo-nav__label">
                  {group.label}
                  <small>{group.items.length}</small>
                </span>
                {group.items.map((item) => (
                  <a
                    className={item.id === "overview" ? "is-active" : ""}
                    href={item.href}
                    key={item.id}
                  >
                    <span>{item.label}</span>
                    <small className="demo-nav__order">{item.position}</small>
                  </a>
                ))}
              </div>
            ))}
          </nav>

          <div className="demo-sidebar__footer">
            <div className="demo-progress-label">
              <span>已实施批次</span>
              <strong>4 / 4</strong>
            </div>
            <Progress value={100} label="已实施批次" />
            <Text as="p" size="xs" tone="subtle">
              P0–P2 已完成，P3 生产质量强化进行中。
            </Text>
          </div>
        </aside>

        <main className="demo-main" id="demo-main" tabIndex={-1}>
          <section className="demo-hero" id="overview">
            <div className="demo-kicker">
              <span>Monoform UI</span>
              <Separator orientation="vertical" />
              <span>Alpha / Beta</span>
            </div>
            <Heading as="h1" size="xl" className="demo-hero__title">
              安静的界面，
              <br />
              严肃的系统。
            </Heading>
            <div className="demo-hero__footer">
              <Text as="p" size="lg" tone="muted" className="demo-hero__lede">
                为高密度企业工作流与 AI 原生应用打造的克制型 React 组件基础。
              </Text>
              <div className="demo-meta">
                <span>
                  <strong>225</strong> 个运行时导出
                </span>
                <span>
                  <strong>5</strong> 套品牌色系
                </span>
                <span>
                  <strong>{componentCatalog.length}</strong> 个主条目
                </span>
              </div>
            </div>
          </section>

          <section className="demo-section" id="catalog">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">00 / 组件目录</span>
                <Heading as="h2" size="lg">
                  先理解分类，再选择组件
                </Heading>
              </div>
              <span className="demo-count">
                {componentCatalog.length} 个主条目 · 225 个运行时导出
              </span>
            </div>

            <div className="demo-catalog-summary">
              <Card className="demo-catalog-summary-item">
                <span>Public API</span>
                <strong>225</strong>
                <small>
                  {componentCatalog.length} 个主条目 · {225 - componentCatalog.length}{" "}
                  个复合子组件
                </small>
              </Card>
              <Card className="demo-catalog-summary-item">
                <span>Stable</span>
                <strong>{catalogStats.stable}</strong>
                <small>默认可用于业务界面</small>
              </Card>
              <Card className="demo-catalog-summary-item">
                <span>Beta</span>
                <strong>{catalogStats.beta}</strong>
                <small>API 可能继续调整</small>
              </Card>
              <Card className="demo-catalog-summary-item">
                <span>Experimental</span>
                <strong>{catalogStats.experimental}</strong>
                <small>第三方或 WebGL 增强能力</small>
              </Card>
              <Card className="demo-catalog-summary-item">
                <span>Documentation</span>
                <strong>{documentationCoverage.explicit}</strong>
                <small>
                  {documentationCoverage.counts.complete} 完整 ·{" "}
                  {documentationCoverage.counts.reference} 参考 ·{" "}
                  {documentationCoverage.counts.stub} 待完善
                </small>
              </Card>
            </div>

            <div className="demo-catalog-grid">
              {filteredCatalogCategories.map((category) => {
                const status = ["stable", "beta", "experimental"]
                  .map((maturity) => ({
                    maturity,
                    count: category.components.filter(
                      (item) => item.maturity === maturity,
                    ).length,
                  }))
                  .filter((item) => item.count > 0);
                return (
                  <Card key={category.id} className="demo-catalog-card">
                    <CardHeader>
                      <div>
                        <CardTitle>{category.label}</CardTitle>
                        <CardDescription>{category.description}</CardDescription>
                      </div>
                      <Badge>{category.components.length}</Badge>
                    </CardHeader>
                    <CardContent>
                      <div className="demo-catalog-maturity">
                        {status.map((item) => (
                          <span data-maturity={item.maturity} key={item.maturity}>
                            {item.maturity} · {item.count}
                          </span>
                        ))}
                      </div>
                      <p>
                        {category.components
                          .slice(0, 8)
                          .map((item) => item.name)
                          .join(" · ")}
                        {category.components.length > 8 ? " …" : ""}
                      </p>
                      <details
                        className="demo-catalog-details"
                        open={normalizedSearch ? true : undefined}
                      >
                        <summary>查看全部组件与成熟度</summary>
                        <ul>
                          {category.components.map((item) => (
                            <li key={item.name}>
                              <div>
                                <a href={`#component/${encodeURIComponent(item.name)}`}>
                                  <code>{item.name}</code>
                                </a>
                                <small>
                                  {getComponentDocContract(item.name).definition}
                                </small>
                              </div>
                              <span data-maturity={item.maturity}>{item.maturity}</span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            {!filteredCatalogCategories.length ? (
              <EmptyState
                icon={<SearchX size={18} aria-hidden="true" />}
                title="没有匹配的组件"
                description="尝试搜索组件名称、定义、使用场景或关键词。"
              />
            ) : null}
          </section>

          <section className="demo-section" id="theme">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">01 / 基础</span>
                <Heading as="h2" size="lg">
                  主题与语义色
                </Heading>
              </div>
              <span className="demo-count">2 套明暗主题 · 5 套品牌色系 · 2 种密度</span>
            </div>

            <Grid columns="1.2fr 0.8fr" gap={4} className="demo-component-grid">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>表面层级</CardTitle>
                    <CardDescription>
                      中性画布与分层表面保持克制，品牌强调色可在五套语义色系间切换。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-theme-swatches">
                    {[
                      ["画布", "var(--mf-canvas)", "页面背景"],
                      ["表面", "var(--mf-surface-2)", "卡片与面板"],
                      ["次级表面", "var(--mf-surface-3)", "控件与内嵌区域"],
                      ["强调色", "var(--mf-accent)", "焦点与状态"],
                      ["文本", "var(--mf-text)", "主要信息"],
                      ["弱化文本", "var(--mf-text-subtle)", "说明与元数据"],
                    ].map(([label, color, usage]) => (
                      <div className="demo-theme-swatch" key={label}>
                        <span style={{ background: color }} aria-hidden="true" />
                        <div>
                          <strong>{label}</strong>
                          <small>{usage}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>主题控制</CardTitle>
                    <CardDescription>
                      模式、密度与系统偏好使用同一套上下文。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={5}>
                    <div className="demo-theme-control">
                      <strong>品牌色系</strong>
                      <Select
                        aria-label="品牌色系"
                        value={colorScheme}
                        onValueChange={(value) => setColorScheme(value as ColorScheme)}
                        options={colorSchemeOptions}
                        width="full"
                      />
                      <div className="demo-color-schemes">
                        {colorSchemeOptions.map((option) => (
                          <Button
                            key={option.value}
                            size="sm"
                            variant={
                              colorScheme === option.value ? "primary" : "secondary"
                            }
                            leadingIcon={
                              <span
                                className="demo-color-scheme-swatch"
                                data-color-scheme={option.value}
                                aria-hidden="true"
                              />
                            }
                            onClick={() => setColorScheme(option.value)}
                          >
                            {option.label}
                          </Button>
                        ))}
                      </div>
                      <small>品牌色不改变成功、警告和错误等状态语义。</small>
                    </div>
                    <Separator />
                    <div className="demo-theme-control">
                      <strong>外观模式</strong>
                      <SegmentedControl
                        ariaLabel="外观模式"
                        value={mode}
                        onValueChange={setMode}
                        options={[
                          { value: "dark", label: "深色" },
                          { value: "light", label: "浅色" },
                          { value: "system", label: "系统" },
                        ]}
                      />
                      <small>
                        当前解析为：{resolvedMode === "dark" ? "深色" : "浅色"}
                      </small>
                    </div>
                    <Separator />
                    <div className="demo-theme-control">
                      <strong>界面密度</strong>
                      <SegmentedControl
                        ariaLabel="界面密度"
                        value={density}
                        onValueChange={setDensity}
                        options={[
                          { value: "comfortable", label: "舒适" },
                          { value: "compact", label: "紧凑" },
                        ]}
                      />
                      <small>控件高度：{density === "compact" ? "32px" : "38px"}</small>
                    </div>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </section>

          <section className="demo-section" id="typography">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">02 / 基础</span>
                <Heading as="h2" size="lg">
                  排版系统
                </Heading>
              </div>
              <span className="demo-count">5 级字号 · 2 种字族</span>
            </div>

            <Card>
              <CardContent>
                <div className="demo-type-specimen">
                  <div className="demo-type-hero">
                    <span>Aa / 中文排版</span>
                    <Heading as="h2" size="xl">
                      构建清晰、可信的智能工作流
                    </Heading>
                    <Text as="p" size="lg" tone="muted">
                      标题使用紧凑字距，正文保持舒展行高，技术标签采用等宽字体。
                    </Text>
                  </div>
                  <div className="demo-type-scale">
                    {[
                      ["Display / 38", "运营控制台", "font-size: 38px"],
                      ["Heading / 28", "运行概览", "font-size: 28px"],
                      ["Title / 20", "本周活跃智能体", "font-size: 20px"],
                      [
                        "Body / 14",
                        "查看执行记录、工具调用和失败原因。",
                        "font-size: 14px",
                      ],
                      ["Meta / 11", "更新于 2 分钟前 · 平台团队", "font-size: 11px"],
                    ].map(([label, sample, token]) => (
                      <div className="demo-type-row" key={label}>
                        <span>{label}</span>
                        <div>
                          <p>{sample}</p>
                          <code>{token}</code>
                        </div>
                      </div>
                    ))}
                    <div className="demo-type-mono">
                      <span>Mono</span>
                      <Code>{'agent.run.status = "completed"'}</Code>
                      <Kbd>⌘</Kbd>
                      <Kbd>K</Kbd>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="demo-section" id="layout">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">03 / 基础</span>
                <Heading as="h2" size="lg">
                  布局与节奏
                </Heading>
              </div>
              <span className="demo-count">4–48px 间距系统</span>
            </div>

            <Grid columns="1.1fr 0.9fr" gap={4} className="demo-component-grid">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>响应式 12 列网格</CardTitle>
                    <CardDescription>
                      内容在桌面分栏，在窄屏自然折叠为单列。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-grid-map" aria-label="十二列网格示意">
                    {Array.from({ length: 12 }, (_, index) => (
                      <span key={index}>{index + 1}</span>
                    ))}
                  </div>
                  <div className="demo-layout-regions">
                    <span>Sidebar</span>
                    <span>Content</span>
                    <span>Inspector</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>间距与圆角</CardTitle>
                    <CardDescription>
                      用统一令牌控制密度，不依赖局部魔法数字。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-spacing-scale">
                    {[4, 8, 12, 16, 24, 32, 48].map((space) => (
                      <div key={space}>
                        <span style={{ width: space }} />
                        <code>{space}px</code>
                      </div>
                    ))}
                  </div>
                  <div className="demo-radius-scale">
                    <span data-radius="6">6</span>
                    <span data-radius="10">10</span>
                    <span data-radius="14">14</span>
                    <span data-radius="18">18</span>
                  </div>
                </CardContent>
              </Card>
            </Grid>
          </section>

          <section className="demo-section" id="backgrounds">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">04 / 基础 · 扩展</span>
                <Heading as="h2" size="lg">
                  背景与表面
                </Heading>
              </div>
              <Badge tone="info">Beta</Badge>
            </div>

            <Grid columns="1.08fr 0.92fr" gap={4} className="demo-component-grid">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>工作区背景</CardTitle>
                    <CardDescription>
                      Ambient、网格和颗粒只建立空间感，默认画布保持完全安静。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-background-controls">
                    <SegmentedControl
                      aria-label="工作区背景"
                      value={backgroundPreset}
                      onValueChange={setBackgroundPreset}
                      options={backgroundPresets}
                    />
                    <SegmentedControl
                      aria-label="背景强度"
                      value={backgroundIntensity}
                      onValueChange={setBackgroundIntensity}
                      options={[
                        { value: "subtle", label: "轻" },
                        { value: "medium", label: "中" },
                        { value: "strong", label: "强" },
                      ]}
                    />
                    <SegmentedControl
                      aria-label="背景运动"
                      value={backgroundMotion}
                      onValueChange={setBackgroundMotion}
                      options={backgroundMotions}
                    />
                  </div>
                  <Card className="demo-background-stage">
                    <Backdrop
                      preset={backgroundPreset}
                      intensity={backgroundIntensity}
                      motion={backgroundMotion}
                      mask="edges"
                    />
                    <div className="demo-background-stage__content">
                      <div className="demo-background-stage__meta">
                        <span>NORTHSTAR / 运行空间</span>
                        <span className="demo-ai-live">
                          <StatusDot tone="online" /> 系统正常
                        </span>
                      </div>
                      <Heading as="h3" size="md">
                        运行概览
                      </Heading>
                      <Text as="p" size="sm" tone="muted">
                        环境光只用于强调区域，数据、表单与长文本继续使用纯画布。
                      </Text>
                      <div className="demo-background-stage__metrics">
                        <span>
                          <strong>12</strong>
                          <small>活跃运行</small>
                        </span>
                        <span>
                          <strong>98.4%</strong>
                          <small>成功率</small>
                        </span>
                        <span>
                          <strong>840ms</strong>
                          <small>中位延迟</small>
                        </span>
                      </div>
                    </div>
                  </Card>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>模块表面</CardTitle>
                    <CardDescription>
                      Plain 与 Raised 承载常规面板，Glass 只用于浮层和展示型表面。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-surface-gallery">
                    {surfacePresets.map((preset) => (
                      <Surface preset={preset} intensity="medium" key={preset}>
                        <div className="demo-surface-gallery__item">
                          <span>{preset}</span>
                          <strong>
                            {preset === "glass"
                              ? "玻璃摘要"
                              : preset === "raised"
                                ? "抬升面板"
                                : "基础面板"}
                          </strong>
                          <small>
                            {preset === "glass"
                              ? "仅用于导航、浮层和展示区域。"
                              : "实色表面、方向边框，无外投影。"}
                          </small>
                        </div>
                      </Surface>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </Grid>

            <Grid
              columns="1fr 1fr"
              gap={4}
              className="demo-component-grid"
              style={{ marginTop: 16 }}
            >
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Agent Composer 背景</CardTitle>
                    <CardDescription>
                      Ambient 只出现在输入面板外部，模型、参数和文本区域保持实色。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-component-backdrop">
                    <Backdrop preset="ambient" intensity="subtle" mask="edges" />
                    <Surface preset="glass" intensity="medium">
                      <div className="demo-component-backdrop__inset">
                        <AgentInput
                          models={agentModels}
                          parameters={agentParameters}
                          onSubmit={() => undefined}
                        />
                      </div>
                    </Surface>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>DataGrid 背景</CardTitle>
                    <CardDescription>
                      数据面板使用纯表面，不加载图片、模糊或持续动画。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Surface preset="plain" className="demo-component-backdrop">
                    <div className="demo-component-backdrop__inset">
                      <DataGrid
                        data={agentRows.slice(0, 2)}
                        columns={agentColumns}
                        enablePagination={false}
                        aria-label="运行记录"
                      />
                    </div>
                  </Surface>
                </CardContent>
              </Card>
            </Grid>
          </section>

          <section className="demo-section" id="actions">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">05 / 操作</span>
                <Heading as="h2" size="lg">
                  层级清晰的操作控件
                </Heading>
              </div>
              <span className="demo-count">8 个组件</span>
            </div>

            <Grid columns="1.15fr 0.85fr" gap={4} className="demo-component-grid">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>按钮层级</CardTitle>
                    <CardDescription>主操作、辅助操作与低干扰工具。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-wrap">
                    <Button
                      variant="primary"
                      trailingIcon={<ArrowRight aria-hidden="true" />}
                    >
                      部署变更
                    </Button>
                    <Button variant="secondary">审阅差异</Button>
                    <Button variant="ghost">取消</Button>
                    <Button variant="danger">删除</Button>
                    <Button variant="primary" loading>
                      保存中
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>身份与状态</CardTitle>
                    <CardDescription>用于人员与对象状态的语义标记。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={4}>
                    <div className="demo-wrap">
                      <Badge dot>草稿</Badge>
                      <Badge tone="success" dot>
                        活跃
                      </Badge>
                      <Badge tone="warning" dot>
                        有风险
                      </Badge>
                      <Badge tone="danger" dot>
                        已阻塞
                      </Badge>
                    </div>
                    <div className="demo-wrap">
                      <Avatar fallback="YL" status="online" />
                      <AvatarGroup>
                        <Avatar fallback="MK" size="sm" />
                        <Avatar fallback="SJ" size="sm" />
                        <Avatar fallback="AW" size="sm" />
                        <Avatar fallback="PL" size="sm" />
                        <Avatar fallback="RN" size="sm" />
                      </AvatarGroup>
                      <Tag onRemove={() => undefined}>企业版</Tag>
                    </div>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </section>

          <section className="demo-section" id="forms">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">06 / 输入</span>
                <Heading as="h2" size="lg">
                  表单基础
                </Heading>
              </div>
              <span className="demo-count">18 个组件</span>
            </div>

            <Grid columns="1.15fr 0.85fr" gap={4} className="demo-component-grid">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>工作区详情</CardTitle>
                    <CardDescription>统一标签、说明、校验和控件尺寸。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={4}>
                    <Grid columns={2} gap={3} className="demo-form-grid">
                      <Field label="工作区名称" required hint="所有团队成员均可见。">
                        <Input defaultValue="北辰运营中心" />
                      </Field>
                      <Field label="负责人邮箱">
                        <Input type="email" defaultValue="ops@monoform.dev" />
                      </Field>
                      <Field label="服务令牌">
                        <PasswordInput defaultValue="monoform-preview-token" />
                      </Field>
                      <Field label="并发智能体" hint="此工作区允许的最大并行运行数。">
                        <NumberInput defaultValue={8} min={1} max={32} />
                      </Field>
                    </Grid>
                    <SearchInput
                      value={search}
                      onValueChange={setSearch}
                      placeholder="搜索成员、角色或团队"
                      aria-label="搜索成员"
                    />
                    <Field label="描述" hint="此基础版本暂未启用 Markdown。">
                      <Textarea defaultValue="供平台运营团队使用的内部工具。" />
                    </Field>
                  </Stack>
                </CardContent>
              </Card>

              <Card id="selection">
                <CardHeader>
                  <div>
                    <CardTitle>选择模式</CardTitle>
                    <CardDescription>
                      原生交互模式，配有可访问状态和焦点管理。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={5}>
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(value) => setChecked(Boolean(value))}
                    >
                      要求双人审批
                    </Checkbox>

                    <div className="demo-setting-row">
                      <div>
                        <strong>安全提醒</strong>
                        <span>发生高风险事件时发送邮件。</span>
                      </div>
                      <Switch
                        checked={alerts}
                        onCheckedChange={setAlerts}
                        aria-label="安全提醒"
                      />
                    </div>

                    <RadioGroup value={plan} onValueChange={setPlan}>
                      <RadioGroupItem
                        value="personal"
                        label="个人"
                        description="单操作人，仅保留本地视图。"
                      />
                      <RadioGroupItem
                        value="team"
                        label="团队"
                        description="共享视图与审计历史。"
                      />
                      <RadioGroupItem
                        value="enterprise"
                        label="企业"
                        description="SSO 与服务商控制。"
                      />
                    </RadioGroup>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Card style={{ marginTop: 16 }}>
              <CardHeader>
                <div>
                  <CardTitle>高级输入模式</CardTitle>
                  <CardDescription>
                    可搜索选择、日期、标签和文件共享同一套字段尺寸。
                  </CardDescription>
                </div>
                <Badge tone="info">新增</Badge>
              </CardHeader>
              <CardContent>
                <Grid columns={2} gap={4} className="demo-form-grid">
                  <Field label="负责团队">
                    <Combobox
                      options={teamOptions}
                      defaultValue="platform"
                      aria-label="负责团队"
                    />
                  </Field>
                  <Field label="发布渠道" hint="选择本次发布覆盖的所有入口。">
                    <MultiSelect
                      options={channelOptions}
                      defaultValue={["web", "api"]}
                      aria-label="发布渠道"
                    />
                  </Field>
                  <Field label="复核日期">
                    <DatePicker
                      aria-label="复核日期"
                      defaultMonth={new Date(2026, 10, 1)}
                      locale="zh-CN"
                    />
                  </Field>
                  <Field label="例外时间窗">
                    <DateRangePicker aria-label="例外时间窗" locale="zh-CN" />
                  </Field>
                  <Field label="策略标签" hint="按回车或逗号添加标签。">
                    <TagInput
                      aria-label="策略标签"
                      defaultValue={["生产环境", "已复核"]}
                    />
                  </Field>
                  <div>
                    <Text
                      as="span"
                      size="sm"
                      weight="medium"
                      className="demo-upload-label"
                    >
                      支持文档
                    </Text>
                    <Upload
                      label="拖入策略文件"
                      description="PDF、Markdown 或文本文件。"
                      accept=".pdf,.md,.txt"
                      maxSize={2 * 1024 * 1024}
                    />
                  </div>
                </Grid>
              </CardContent>
            </Card>

            <Card style={{ marginTop: 16 }}>
              <CardHeader>
                <div>
                  <CardTitle>结构化选择与范围</CardTitle>
                  <CardDescription>
                    层级数据、分组选项与范围值共享一套控件语言。
                  </CardDescription>
                </div>
                <Badge tone="info">P1</Badge>
              </CardHeader>
              <CardContent>
                <Grid columns={2} gap={4} className="demo-form-grid">
                  <Field label="工作区命名空间" hint="用于区分不同环境的运行。">
                    <InputGroup
                      defaultValue="northstar"
                      prefix="console/"
                      suffix=".monoform.dev"
                    />
                  </Field>
                  <Field label="决策负责人" hint="没有匹配项时可直接输入自由文本。">
                    <Autocomplete
                      aria-label="决策负责人"
                      options={teamOptions}
                      defaultValue="平台团队"
                    />
                  </Field>
                  <Field label="资源范围" hint="搜索并选择嵌套的工作区节点。">
                    <TreeSelect
                      aria-label="资源范围"
                      nodes={workspaceNodes}
                      defaultExpanded={["platform", "runtime"]}
                    />
                  </Field>
                  <Field label="运行清单" hint="用于结构化元数据的紧凑文件输入。">
                    <FileInput
                      accept=".json,.yaml,.yml,.md"
                      description="支持 JSON、YAML 或 Markdown。"
                    />
                  </Field>
                  <CheckboxGroup
                    label="访问范围"
                    direction="horizontal"
                    defaultValue={["read"]}
                    options={[
                      { value: "read", label: "读取", description: "查看运行输出" },
                      { value: "write", label: "写入", description: "编辑配置" },
                      { value: "admin", label: "管理", description: "管理访问权限" },
                    ]}
                  />
                  <Stack gap={4}>
                    <Field label="并发工作进程">
                      <Slider
                        aria-label="并发工作进程"
                        defaultValue={4}
                        min={1}
                        max={8}
                        formatValue={(value) => `${value} 个智能体`}
                      />
                    </Field>
                    <Field label="延迟预算" hint="保持上下限阈值平衡。">
                      <RangeSlider
                        aria-label="延迟预算"
                        defaultValue={{ start: 20, end: 80 }}
                        formatValue={(value) => `${value}ms`}
                      />
                    </Field>
                  </Stack>
                </Grid>
              </CardContent>
            </Card>
          </section>

          <section className="demo-section" id="navigation">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">07 / 导航</span>
                <Heading as="h2" size="lg">
                  标签页与高密度上下文
                </Heading>
              </div>
              <span className="demo-count">7 个组件</span>
            </div>

            <Grid
              columns="1fr 1fr"
              gap={4}
              className="demo-component-grid"
              style={{ marginBottom: 16 }}
            >
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>位置与分页</CardTitle>
                    <CardDescription>适用于深层工作区的紧凑导航。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={4}>
                    <Breadcrumb>
                      <BreadcrumbList>
                        <BreadcrumbItem>
                          <BreadcrumbLink href="#overview">工作区</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                          <BreadcrumbLink href="#navigation">智能体</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                          <BreadcrumbPage>链路 0184</BreadcrumbPage>
                        </BreadcrumbItem>
                      </BreadcrumbList>
                    </Breadcrumb>
                    <Separator />
                    <Pagination page={page} pageCount={12} onPageChange={setPage} />
                  </Stack>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>流程进度</CardTitle>
                    <CardDescription>步骤展示完成状态与当前位置。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stepper
                    current={step}
                    onStepClick={setStep}
                    steps={[
                      { label: "连接", description: "服务商就绪" },
                      { label: "配置", description: "策略已应用" },
                      { label: "验证", description: "运行检查" },
                      { label: "发布", description: "正式上线" },
                    ]}
                  />
                  <div className="demo-wrap" style={{ marginTop: 18 }}>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={step === 0}
                      onClick={() => setStep((value) => Math.max(0, value - 1))}
                    >
                      上一步
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={step === 3}
                      onClick={() => setStep((value) => Math.min(3, value + 1))}
                    >
                      继续
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </Grid>

            <Card>
              <CardContent>
                <Tabs defaultValue="activity">
                  <TabsList aria-label="工作区视图">
                    <TabsTrigger value="activity">活动</TabsTrigger>
                    <TabsTrigger value="settings">设置</TabsTrigger>
                    <TabsTrigger value="access">权限</TabsTrigger>
                  </TabsList>
                  <TabsContent value="activity">
                    <div className="demo-tab-row">
                      <span className="demo-tab-icon">
                        <Blocks size={16} aria-hidden="true" />
                      </span>
                      <div>
                        <strong>链路采集已启用</strong>
                        <Text as="p" size="sm" tone="muted">
                          过去一小时同步了 12 次智能体运行。
                        </Text>
                      </div>
                      <Badge tone="success" dot>
                        已同步
                      </Badge>
                    </div>
                  </TabsContent>
                  <TabsContent value="settings">
                    <div className="demo-tab-row">
                      <span className="demo-tab-icon">
                        <Component size={16} aria-hidden="true" />
                      </span>
                      <div>
                        <strong>组件密度</strong>
                        <Text as="p" size="sm" tone="muted">
                          调整整个工作区的信息密度。
                        </Text>
                      </div>
                      <SegmentedControl
                        ariaLabel="演示组件密度"
                        value={density}
                        onValueChange={setDensity}
                        options={[
                          { value: "comfortable", label: "默认" },
                          { value: "compact", label: "紧凑" },
                        ]}
                      />
                    </div>
                  </TabsContent>
                  <TabsContent value="access">
                    <div className="demo-tab-row">
                      <span className="demo-tab-icon">
                        <WandSparkles size={16} aria-hidden="true" />
                      </span>
                      <div>
                        <strong>审批策略</strong>
                        <Text as="p" size="sm" tone="muted">
                          高风险工具调用由两位操作人共同复核。
                        </Text>
                      </div>
                      <Badge>策略 02</Badge>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </section>

          <section className="demo-section" id="overlays">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">08 / 浮层</span>
                <Heading as="h2" size="lg">
                  带有上下文的打断
                </Heading>
              </div>
              <span className="demo-count">18 个组件</span>
            </div>

            <Grid columns="1fr 1fr" gap={4} className="demo-component-grid">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>对话框与抽屉</CardTitle>
                    <CardDescription>
                      适用于决策、编辑和详情查看的焦点管理界面。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-wrap">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="secondary">打开对话框</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>创建智能体策略</DialogTitle>
                          <DialogDescription>
                            定义哪些工具在执行前需要第二位操作人确认。
                          </DialogDescription>
                        </DialogHeader>
                        <Stack gap={4} style={{ marginTop: 20 }}>
                          <Field label="策略名称">
                            <Input defaultValue="生产环境保护规则" />
                          </Field>
                          <Field label="审批阈值" hint="超过此风险等级的操作需要复核。">
                            <NumberInput defaultValue={2} min={1} max={5} />
                          </Field>
                        </Stack>
                        <DialogFooter>
                          <DialogClose asChild>
                            <Button variant="ghost">取消</Button>
                          </DialogClose>
                          <DialogClose asChild>
                            <Button variant="primary">创建策略</Button>
                          </DialogClose>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Drawer>
                      <DrawerTrigger asChild>
                        <Button
                          variant="secondary"
                          leadingIcon={<PanelRight aria-hidden="true" />}
                        >
                          打开抽屉
                        </Button>
                      </DrawerTrigger>
                      <DrawerContent>
                        <DrawerHeader>
                          <DrawerTitle>链路详情</DrawerTitle>
                          <DrawerDescription>
                            无需离开表格即可查看完整执行路径。
                          </DrawerDescription>
                        </DrawerHeader>
                        <Stack gap={4} style={{ marginTop: 22 }}>
                          <Alert title="工具调用已批准" tone="success">
                            代码库访问已通过策略检查。
                          </Alert>
                          <Field label="运行备注">
                            <Textarea defaultValue="已由平台运营团队验证。" />
                          </Field>
                        </Stack>
                        <DrawerFooter>
                          <DrawerClose asChild>
                            <Button variant="ghost">关闭</Button>
                          </DrawerClose>
                          <Button variant="primary">保存备注</Button>
                        </DrawerFooter>
                      </DrawerContent>
                    </Drawer>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="danger">归档运行</Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>归档这次智能体运行？</AlertDialogTitle>
                          <AlertDialogDescription>
                            链路仍可供审计人员查看，但会从活动视图中移除。
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel asChild>
                            <Button variant="ghost">取消</Button>
                          </AlertDialogCancel>
                          <AlertDialogAction asChild>
                            <Button variant="danger">归档</Button>
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>上下文操作</CardTitle>
                    <CardDescription>
                      锚定到当前任务的菜单、提示和浮层说明。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={4}>
                    <div className="demo-wrap">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="secondary">筛选设置</Button>
                        </PopoverTrigger>
                        <PopoverContent align="start">
                          <Stack gap={3}>
                            <Text size="sm" weight="medium">
                              显示密度
                            </Text>
                            <Text size="xs" tone="muted">
                              所有行将使用当前工作区密度显示。
                            </Text>
                            <SegmentedControl
                              ariaLabel="浮层密度"
                              value={density}
                              onValueChange={setDensity}
                              options={[
                                { value: "comfortable", label: "默认" },
                                { value: "compact", label: "紧凑" },
                              ]}
                            />
                          </Stack>
                        </PopoverContent>
                      </Popover>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="secondary"
                            leadingIcon={<Settings2 aria-hidden="true" />}
                          >
                            行操作
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuLabel>链路</DropdownMenuLabel>
                          <DropdownMenuItem>
                            <Play size={13} aria-hidden="true" /> 重新运行
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Copy size={13} aria-hidden="true" /> 复制链路 ID
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem disabled>
                            <ShieldAlert size={13} aria-hidden="true" /> 受限操作
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <IconButton label="更多信息" variant="secondary">
                            <Ellipsis aria-hidden="true" />
                          </IconButton>
                        </TooltipTrigger>
                        <TooltipContent>
                          工具提示提供简短、不阻塞操作的上下文。
                        </TooltipContent>
                      </Tooltip>
                    </div>

                    <Separator />

                    <Button
                      variant="primary"
                      leadingIcon={<WandSparkles aria-hidden="true" />}
                      onClick={() => setToastOpen(true)}
                    >
                      发布变更
                    </Button>
                    <Toast open={toastOpen} onOpenChange={setToastOpen} duration={4500}>
                      <div>
                        <ToastTitle>变更已发布</ToastTitle>
                        <ToastDescription>
                          新策略已对所有智能体运行生效。
                        </ToastDescription>
                      </div>
                      <ToastClose>关闭</ToastClose>
                    </Toast>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </section>

          <section className="demo-section" id="feedback">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">09 / 反馈</span>
                <Heading as="h2" size="lg">
                  清晰而克制的状态
                </Heading>
              </div>
              <span className="demo-count">10 个组件</span>
            </div>

            <Grid
              columns="1fr 1fr 1fr"
              gap={4}
              className="demo-component-grid demo-component-grid--three"
            >
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>系统通知</CardTitle>
                    <CardDescription>具有语义对比度的信息状态。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Alert title="模型路由已更新" tone="info">
                    新会话将使用已批准的低延迟服务商。
                  </Alert>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>状态通知堆栈</CardTitle>
                    <CardDescription>多语义状态、自动消失和悬停暂停。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Card className="demo-status-toast-stage">
                    <StatusToastStack
                      items={[
                        {
                          id: "sync-success",
                          tone: "success",
                          title: "同步完成",
                          message: "3 个工作区已更新。",
                          duration: Number.POSITIVE_INFINITY,
                        },
                        {
                          id: "sync-warning",
                          tone: "warning",
                          title: "配额接近上限",
                          message: "本月剩余 8% 的请求额度。",
                          duration: Number.POSITIVE_INFINITY,
                        },
                        {
                          id: "sync-info",
                          tone: "info",
                          title: "策略已同步",
                          message: "更改将在下一轮运行中生效。",
                          duration: Number.POSITIVE_INFINITY,
                        },
                      ]}
                    />
                  </Card>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>加载结构</CardTitle>
                    <CardDescription>数据到达前保持稳定布局。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={3}>
                    <Stack direction="row" gap={3} align="center">
                      <Skeleton width={34} height={34} circle />
                      <Stack gap={1} style={{ flex: 1 }}>
                        <Skeleton width="65%" height={10} />
                        <Skeleton width="42%" height={8} />
                      </Stack>
                    </Stack>
                    <Separator />
                    <Progress value={68} label="导入进度" />
                  </Stack>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>空状态</CardTitle>
                    <CardDescription>在空白区域提供有价值的下一步。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <EmptyState
                    icon={<SearchX size={18} aria-hidden="true" />}
                    title="未找到链路"
                    description="请调整筛选条件，或启动新的智能体运行。"
                    action={<Button size="sm">新建运行</Button>}
                  />
                </CardContent>
              </Card>
            </Grid>
          </section>

          <section className="demo-section" id="data-grid">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">10 / 数据表格</span>
                <Heading as="h2" size="lg">
                  高密度数据，低视觉噪声
                </Heading>
              </div>
              <span className="demo-count">Beta · 受控服务端数据网格</span>
            </div>

            <Stack gap="3">
              <SavedViews
                views={gridSavedViews}
                activeId={savedView}
                onSelect={selectGridView}
              />
              <DataGrid
                data={serverGridPage}
                columns={agentColumns}
                getRowId={(row) => row.id}
                state={serverGridState}
                onStateChange={handleGridStateChange}
                rowCount={serverGridRows.length}
                manualPagination
                manualFiltering
                manualSorting
                searchPlaceholder="搜索任务、负责人或状态"
                ariaLabel="智能体运行记录"
                rowDetailTitle={(row) => row.name}
                toolbarActions={<Button variant="secondary">导出</Button>}
                bulkActions={(selected) => (
                  <>
                    <Button size="sm" variant="secondary">
                      比较 {selected.length} 项
                    </Button>
                    <Button size="sm" variant="danger">
                      归档
                    </Button>
                  </>
                )}
              />
            </Stack>
          </section>

          <section className="demo-section" id="data-workbench">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">11 / 数据工作台</span>
                <Heading as="h2" size="lg">
                  从筛选到批量操作
                </Heading>
              </div>
              <span className="demo-count">10 个集合与工作台组件</span>
            </div>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>组合筛选</CardTitle>
                  <CardDescription>
                    字段、条件、值以及全部/任一关系使用同一套结构化模型。
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <FilterBuilder
                  fields={[
                    {
                      id: "status",
                      label: "状态",
                      type: "select",
                      options: [
                        { value: "running", label: "运行中" },
                        { value: "complete", label: "已完成" },
                        { value: "failed", label: "失败" },
                      ],
                    },
                    { id: "owner", label: "负责人", type: "text" },
                    { id: "latency", label: "耗时", type: "number" },
                  ]}
                  defaultValue={[
                    {
                      id: "demo-filter-1",
                      field: "status",
                      operator: "equals",
                      value: "failed",
                    },
                    {
                      id: "demo-filter-2",
                      field: "latency",
                      operator: "greater-than",
                      value: "2000",
                    },
                  ]}
                />
                <BulkActionBar
                  style={{ marginTop: 12 }}
                  selectedCount={3}
                  actions={
                    <>
                      <Button size="sm" variant="secondary">
                        比较
                      </Button>
                      <Button size="sm" variant="secondary">
                        重新运行
                      </Button>
                      <Button size="sm" variant="danger">
                        删除
                      </Button>
                    </>
                  }
                />
              </CardContent>
            </Card>

            <Grid
              columns="1fr 1fr"
              gap={4}
              className="demo-component-grid"
              style={{ marginTop: 16 }}
            >
              <Card>
                <CardContent>
                  <ColumnSettings
                    columns={[
                      { id: "run", label: "任务", hideable: false, width: 180 },
                      { id: "owner", label: "负责人", width: 130 },
                      { id: "status", label: "状态", width: 120 },
                      { id: "latency", label: "耗时", width: 100 },
                    ]}
                  />
                </CardContent>
              </Card>
              <Card>
                <CardContent>
                  <SavedViews
                    activeId={savedView}
                    onSelect={selectGridView}
                    onCreate={() => undefined}
                    onRename={() => undefined}
                    onDelete={() => undefined}
                    views={gridSavedViews}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid
              columns="1fr 1fr"
              gap={4}
              className="demo-component-grid"
              style={{ marginTop: 16 }}
            >
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>层级资源</CardTitle>
                    <CardDescription>支持展开、选择与键盘方向导航。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={2}>
                    <PageBreadcrumb
                      back={{ label: "返回平台", href: "#data-workbench" }}
                      items={[
                        { label: "全部资源", href: "#data-workbench" },
                        { label: "平台", href: "#data-workbench" },
                        { label: "运行时" },
                      ]}
                    />
                    <TreeView
                      aria-label="层级资源"
                      selected="runtime"
                      defaultExpanded={["platform", "runtime"]}
                      nodes={[
                        {
                          id: "platform",
                          label: "平台",
                          children: [
                            {
                              id: "runtime",
                              label: "运行时",
                              children: [
                                { id: "workers", label: "工作进程" },
                                { id: "queues", label: "任务队列" },
                              ],
                            },
                            { id: "storage", label: "存储" },
                          ],
                        },
                        { id: "security", label: "安全" },
                      ]}
                    />
                  </Stack>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>运行时间线</CardTitle>
                    <CardDescription>展示审批、工具执行与状态变更。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Timeline
                    items={[
                      {
                        id: "created",
                        title: "运行已创建",
                        description: "由策略复核任务触发",
                        timestamp: "10:24",
                        actor: "平台团队",
                        status: "success",
                        icon: <Check size={11} aria-hidden="true" />,
                      },
                      {
                        id: "tool",
                        title: "检索知识库",
                        description: "工具调用完成，耗时 840ms",
                        timestamp: "10:25",
                        status: "success",
                      },
                      {
                        id: "warning",
                        title: "检测到超时模式",
                        description: "5 条记录来自同一检索步骤",
                        timestamp: "10:26",
                        status: "warning",
                      },
                    ]}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid
              columns="0.9fr 1.1fr"
              gap={4}
              className="demo-component-grid"
              style={{ marginTop: 16 }}
            >
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>最近运行</CardTitle>
                    <CardDescription>适用于紧凑的导航与摘要列表。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <DataList
                    items={agentRows.slice(0, 4).map((row) => ({
                      id: row.id,
                      title: row.name,
                      description: row.owner,
                      meta: row.updated,
                      leading: (
                        <StatusDot
                          tone={
                            row.status === "失败"
                              ? "danger"
                              : row.status === "运行中"
                                ? "busy"
                                : "online"
                          }
                        />
                      ),
                    }))}
                  />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>语义表格</CardTitle>
                    <CardDescription>
                      适用于不需要 DataGrid 状态模型的静态数据。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table
                    caption="最近运行摘要"
                    data={agentRows.slice(0, 4)}
                    getRowKey={(row) => row.id}
                    onRowClick={() => undefined}
                    getRowAriaLabel={(row) => `打开运行 ${row.name}`}
                    columns={[
                      { id: "name", header: "任务", cell: (row) => row.name },
                      { id: "owner", header: "负责人", cell: (row) => row.owner },
                      { id: "status", header: "状态", cell: (row) => row.status },
                      {
                        id: "latency",
                        header: "耗时",
                        align: "right",
                        cell: (row) => row.latency,
                      },
                    ]}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Card style={{ marginTop: 16 }}>
              <CardHeader>
                <div>
                  <CardTitle>集合类型选择</CardTitle>
                  <CardDescription>
                    先按内容性质选择排布，再决定列表、卡片、表格或时间线。
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <DescriptionList>
                  <DescriptionItem label="图片与视觉素材">
                    MediaGrid：标准网格或按实测高度分配的瀑布流
                  </DescriptionItem>
                  <DescriptionItem label="文档与报表">
                    DocumentList：列表或卡片；对话附件继续使用 AttachmentList
                  </DescriptionItem>
                  <DescriptionItem label="人员与团队">
                    List + Avatar / AvatarGroup，强调身份而非文件元数据
                  </DescriptionItem>
                  <DescriptionItem label="活动与执行记录">
                    Timeline 或 ToolCall，按时间顺序表达状态变化
                  </DescriptionItem>
                  <DescriptionItem label="结构化比较">
                    Table 或 DataGrid，需要列对齐、排序或批量操作时使用
                  </DescriptionItem>
                  <DescriptionItem label="层级资源">
                    TreeView；表单内选择层级值使用 TreeSelect
                  </DescriptionItem>
                </DescriptionList>
              </CardContent>
            </Card>

            <Card style={{ marginTop: 16 }}>
              <CardHeader className="demo-collection-card-header">
                <div>
                  <CardTitle>图片媒体集合</CardTitle>
                  <CardDescription>
                    标准网格统一裁切；瀑布流首屏按列轮转，追加素材进入当前实测最低列。
                  </CardDescription>
                </div>
                <Stack
                  className="demo-collection-controls"
                  direction="row"
                  gap={2}
                  align="center"
                  wrap
                >
                  <SegmentedControl
                    aria-label="图片集合排布"
                    value={mediaLayout}
                    onValueChange={setMediaLayout}
                    options={[
                      { value: "grid", label: "标准网格" },
                      { value: "masonry", label: "瀑布流" },
                    ]}
                  />
                  <Button
                    variant="secondary"
                    disabled={mediaItemCount >= mediaCollectionItems.length}
                    onClick={() =>
                      setMediaItemCount((count) =>
                        Math.min(mediaCollectionItems.length, count + 2),
                      )
                    }
                  >
                    加载更多素材
                  </Button>
                </Stack>
              </CardHeader>
              <CardContent>
                <MediaGrid
                  aria-label="图片媒体集合"
                  items={mediaCollectionItems.slice(0, mediaItemCount)}
                  layout={mediaLayout}
                  minColumnWidth={190}
                  maxColumns={3}
                />
              </CardContent>
            </Card>

            <Card style={{ marginTop: 16 }}>
              <CardHeader className="demo-collection-card-header">
                <div>
                  <CardTitle>文档集合</CardTitle>
                  <CardDescription>
                    标题、类型、大小、时间、负责人、标签和状态保持一致顺序。
                  </CardDescription>
                </div>
                <Stack
                  className="demo-collection-controls"
                  direction="row"
                  gap={2}
                  align="center"
                  wrap
                >
                  <SegmentedControl
                    aria-label="文档集合排布"
                    value={documentLayout}
                    onValueChange={setDocumentLayout}
                    options={[
                      { value: "list", label: "列表" },
                      { value: "cards", label: "卡片" },
                    ]}
                  />
                </Stack>
              </CardHeader>
              <CardContent>
                <DocumentList
                  aria-label="文档集合"
                  items={documentCollectionItems}
                  layout={documentLayout}
                />
              </CardContent>
            </Card>
          </section>

          <section className="demo-section" id="charts">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">11B / 数据图表</span>
                <Heading as="h2" size="lg">
                  用趋势、比较与构成解释数据
                </Heading>
              </div>
              <Badge tone="info">Beta</Badge>
            </div>

            <Grid columns="1.18fr 0.82fr" gap={4} className="demo-component-grid">
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>请求与错误趋势</CardTitle>
                    <CardDescription>
                      多系列折线共享时间轴，危险语义只用于错误系列。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <LineChart
                    aria-label="请求与错误趋势"
                    series={chartTrendSeries}
                    height={260}
                    formatX={(value) => String(value)}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>配额与近期变化</CardTitle>
                    <CardDescription>范围值与紧凑趋势使用不同图表职责。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Stack gap={4}>
                    <RadialGauge
                      aria-label="本月配额使用"
                      value={68}
                      label="本月配额"
                      height={190}
                    />
                    <Sparkline
                      aria-label="近七日请求趋势"
                      values={[18, 24, 21, 36, 32, 49, 46, 58]}
                      height={40}
                      area
                      showLast
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid
              columns="1fr 1fr"
              gap={4}
              className="demo-component-grid"
              style={{ marginTop: 16 }}
            >
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>团队使用量</CardTitle>
                    <CardDescription>分组柱状图用于离散分类比较。</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <BarChart
                    aria-label="团队周使用量"
                    series={chartBarSeries}
                    height={250}
                    formatX={(value) => String(value)}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>套餐构成</CardTitle>
                    <CardDescription>
                      少量类别使用环形图，精确值保留在图例中。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <DonutChart
                    aria-label="套餐构成"
                    centerLabel="套餐用户"
                    height={250}
                    data={[
                      { label: "Free", value: 38 },
                      { label: "Team", value: 31 },
                      { label: "Pro", value: 18 },
                      { label: "Business", value: 9 },
                      { label: "Enterprise", value: 4 },
                    ]}
                  />
                </CardContent>
              </Card>
            </Grid>
          </section>

          <section className="demo-section demo-section--ai" id="ai-status">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">12 / 实时组件</span>
                <Heading as="h2" size="lg">
                  AI 状态
                </Heading>
              </div>
              <Badge tone="success" dot>
                就绪
              </Badge>
            </div>

            <Card className="demo-ai-panel">
              <div className="demo-ai-stage">
                <div className="demo-ai-stage__top">
                  <span>智能体状态界面</span>
                  <span className="demo-ai-live">
                    <StatusDot tone="online" pulse /> 实时
                  </span>
                </div>
                <div className="demo-ai-visual">
                  <AIStatusOrb
                    state={aiState}
                    size={compactAi ? 148 : 214}
                    speed={0.9}
                    paused={paused}
                  />
                  <AIStatusPill
                    state={aiState}
                    elapsed={aiState === "thinking" ? "2.4 秒" : undefined}
                  />
                </div>
                <SegmentedControl
                  className="demo-state-switcher"
                  aria-label="AI 助手状态"
                  value={aiState}
                  onValueChange={setAiState}
                  options={states.map((state) => ({
                    value: state,
                    label: aiStateLabels[state],
                  }))}
                />
              </div>

              <div className="demo-ai-inspector">
                <div>
                  <span className="demo-eyebrow">信号来源</span>
                  <Heading as="h3" size="md">
                    可接入服务商的 API
                  </Heading>
                  <Text as="p" size="sm" tone="muted" className="demo-inspector-copy">
                    同一个状态球接收语义化助手状态，服务商适配层保持在视觉层之外。
                  </Text>
                </div>

                <Field label="服务商" hint="模拟模式不会请求任何凭证。">
                  <Select
                    value={provider}
                    onValueChange={setProvider}
                    options={[
                      { value: "simulation", label: "模拟模式" },
                      { value: "openai", label: "OpenAI Realtime" },
                      { value: "elevenlabs", label: "ElevenLabs" },
                      { value: "livekit", label: "LiveKit" },
                    ]}
                  />
                </Field>

                <div className="demo-setting-row">
                  <div>
                    <strong>暂停动画</strong>
                    <span>减少动态效果的回退状态始终可见。</span>
                  </div>
                  <Switch
                    checked={paused}
                    onCheckedChange={setPaused}
                    aria-label="暂停动画"
                  />
                </div>
                <div className="demo-setting-row">
                  <div>
                    <strong>紧凑状态球</strong>
                    <span>在对话和行内尺寸之间切换。</span>
                  </div>
                  <Checkbox
                    checked={compactAi}
                    onCheckedChange={(value) => setCompactAi(Boolean(value))}
                    aria-label="使用紧凑状态球"
                  />
                </div>

                <div className="demo-code-line">
                  <Code>{`<AIStatusOrb state="${aiState}" />`}</Code>
                  <IconButton
                    label="复制代码"
                    size="sm"
                    onClick={() =>
                      navigator.clipboard?.writeText(`<AIStatusOrb state="${aiState}" />`)
                    }
                  >
                    <Copy aria-hidden="true" />
                  </IconButton>
                </div>
              </div>
            </Card>
          </section>

          <section className="demo-section" id="agent-input">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">13 / Agent 输入</span>
                <Heading as="h2" size="lg">
                  从一句话开始工作
                </Heading>
              </div>
              <Badge tone="info">复合组件</Badge>
            </div>

            <Card className="demo-agent-card">
              <CardHeader>
                <div>
                  <CardTitle>Agent Composer</CardTitle>
                  <CardDescription>
                    文本、模型、运行参数、附件和发送动作在一个连续输入面板中完成。
                  </CardDescription>
                </div>
                <Badge tone="success" dot>
                  可接入
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="demo-agent-beam-control">
                  <div>
                    <strong>Border Beam</strong>
                    <span>切换输入面板的动态边框状态</span>
                  </div>
                  <SegmentedControl
                    ariaLabel="Border Beam 状态"
                    value={agentBeam}
                    onValueChange={(value) => setAgentBeam(value as AgentInputBeamState)}
                    options={[
                      { value: "none", label: "关闭" },
                      { value: "auto", label: "自动" },
                      { value: "md", label: "大边框" },
                      { value: "line", label: "底边" },
                      { value: "pulse-inner", label: "内脉冲" },
                      { value: "pulse-outside", label: "外脉冲" },
                    ]}
                  />
                </div>
                <AgentInput
                  models={agentModels}
                  parameters={agentParameters}
                  beam={agentBeam}
                  beamColorVariant="ocean"
                  beamStrength={0.68}
                  defaultValue="分析最近 24 小时的失败运行，定位共同原因，并给出修复优先级。"
                  placeholder="描述任务、提出问题，或粘贴需要处理的上下文…"
                  maxLength={8000}
                  accept=".txt,.md,.json,.csv,.pdf"
                  onSubmit={async () => {
                    await new Promise((resolve) => setTimeout(resolve, 850));
                  }}
                />
                <SuggestionList
                  className="demo-agent-suggestions"
                  suggestions={[
                    {
                      id: "summary",
                      label: "总结今日变更",
                      onSelect: () => undefined,
                    },
                    {
                      id: "failures",
                      label: "检查失败原因",
                      onSelect: () => undefined,
                    },
                    {
                      id: "release",
                      label: "生成发布说明",
                      onSelect: () => undefined,
                    },
                  ]}
                />
                <p className="demo-agent-note">
                  模型与参数选择器可通过 `models`、`parameters` 配置，提交时统一返回结构化
                  payload。
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="demo-section" id="creation-input">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">14 / AI 创作输入</span>
                <Heading as="h2" size="lg">
                  从参考素材到生成参数
                </Heading>
              </div>
              <Badge tone="info">复合创作</Badge>
            </div>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>图片创作</CardTitle>
                  <CardDescription>
                    提示词、参考图、主体引用、模型、比例、分辨率和生成数量在同一个创作入口中完成。
                  </CardDescription>
                </div>
                <Badge tone="success" dot>
                  可接入
                </Badge>
              </CardHeader>
              <CardContent>
                <AICreationInput
                  models={aiCreationModels}
                  references={aiCreationReferences}
                  cost={{ remaining: 8, total: 9 }}
                  defaultValue={{
                    prompt: "为银色智能体生成一张电影感产品海报，保持干净的深色背景。",
                    ratio: "16:9",
                    resolution: "2K",
                    count: 2,
                  }}
                  onCreateReference={() => undefined}
                  onSubmit={async () => {
                    await new Promise((resolve) => setTimeout(resolve, 700));
                  }}
                />
                <p className="demo-agent-note">
                  比例与分辨率是综合设置项；打开后可继续调整尺寸和锁定比例。输入 @
                  可引用主体。
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="demo-section" id="agent-conversation">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">15 / Agent 会话</span>
                <Heading as="h2" size="lg">
                  从思考到工具结果
                </Heading>
              </div>
              <span className="demo-count">10 个会话组件</span>
            </div>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>诊断失败运行</CardTitle>
                  <CardDescription>
                    消息、流式文本、推理、工具调用、结果、引用和后续建议使用同一状态模型。
                  </CardDescription>
                </div>
                <Badge tone="success" dot>
                  进行中
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="demo-agent-conversation">
                  <ChatThread className="demo-chat-thread" ariaLabel="智能体诊断对话">
                    <ChatMessage role="system">
                      已连接工作区运行数据与内部知识库
                    </ChatMessage>
                    <ChatMessage role="user" name="你" timestamp="刚刚">
                      分析最近 24 小时的失败运行，找出共同原因，并给出修复优先级。
                    </ChatMessage>
                    <ChatMessage
                      role="assistant"
                      name="Monoform Agent"
                      timestamp="正在回复"
                      status="streaming"
                      actions={
                        <MessageActions
                          content="最近 24 小时共发现 7 次失败运行，其中 5 次来自工具调用超时。"
                          onRetry={() => undefined}
                          onFeedback={() => undefined}
                          onMore={() => undefined}
                        />
                      }
                    >
                      <ReasoningPanel
                        status="complete"
                        duration="4.2 秒"
                        title="检索失败链路并归类共同原因"
                      >
                        对比错误码、工具耗时和重试记录，优先排查失败频率最高的知识库检索步骤。
                      </ReasoningPanel>
                      <ToolCall
                        name="search_runs"
                        title="检索失败运行"
                        description="聚合最近 24 小时内的失败事件。"
                        status="complete"
                        parameters={{
                          时间范围: "最近 24 小时",
                          状态: "失败",
                          工作区: "Northstar",
                        }}
                      >
                        <ToolResult
                          status="success"
                          title="找到 7 条失败记录"
                          output="5 × tool_timeout · 1 × auth_expired · 1 × invalid_schema"
                        />
                      </ToolCall>
                      <p>
                        最近 24 小时共发现 7 次失败运行，其中 5
                        次来自工具调用超时。建议先调整检索工具的 8
                        秒超时阈值，再检查凭证自动刷新。
                      </p>
                      <div className="demo-chat-citations">
                        <Citation
                          index={1}
                          title="运行失败诊断手册"
                          source="内部知识库"
                          locator="第 3 节"
                          href="#agent-conversation"
                        />
                        <Citation
                          index={2}
                          title="工具重试与超时策略"
                          source="平台规范"
                          onClick={() => undefined}
                        />
                      </div>
                      <StreamingText
                        text="我正在补充受影响工作区和建议的修复顺序…"
                        state="streaming"
                      />
                    </ChatMessage>
                  </ChatThread>

                  {/* component-exception: demo context panel is not a product navigation sidebar. */}
                  <aside className="demo-agent-conversation__side">
                    <ModelSelector
                      defaultValue="gpt-5"
                      options={[
                        {
                          value: "gpt-5",
                          label: "GPT-5",
                          description: "通用推理与工具调用",
                          contextWindow: "128K",
                          badges: ["推荐"],
                        },
                        {
                          value: "local",
                          label: "本地模型",
                          description: "数据不会离开当前设备",
                          contextWindow: "32K",
                        },
                      ]}
                    />
                    <ContextMeter used={72000} limit={128000} reserved={8000} />
                    <Text as="strong" size="sm">
                      当前上下文
                    </Text>
                    <AttachmentList
                      files={[
                        {
                          id: "trace",
                          name: "failed-runs.json",
                          type: "JSON",
                          size: "128 KB",
                          status: "ready",
                        },
                        {
                          id: "policy",
                          name: "retry-policy.md",
                          type: "Markdown",
                          size: "12 KB",
                          status: "uploading",
                          progress: 68,
                        },
                      ]}
                    />
                    <SuggestionList
                      suggestions={[
                        {
                          id: "sort",
                          label: "按影响范围排序",
                          description: "显示受影响的用户和任务",
                          onSelect: () => undefined,
                        },
                        {
                          id: "fix",
                          label: "生成修复清单",
                          description: "输出负责人和预计耗时",
                          onSelect: () => undefined,
                        },
                        {
                          id: "alert",
                          label: "创建异常告警",
                          description: "监控相同工具超时",
                          onSelect: () => undefined,
                        },
                      ]}
                    />
                  </aside>
                </div>
                <div className="demo-ai-interaction-grid">
                  <ClarificationPrompt
                    title="选择修复策略"
                    description="智能体需要确认后才能继续执行。"
                    options={[
                      {
                        value: "safe",
                        label: "安全优先",
                        description: "先增加超时与重试，再观察一轮",
                      },
                      {
                        value: "fast",
                        label: "快速修复",
                        description: "立即调整阈值并重新部署",
                      },
                    ]}
                    onSubmit={() => undefined}
                  />
                  <ApprovalRequest
                    title="允许重新部署"
                    description="将修复后的版本发布到生产环境。"
                    risk="high"
                    items={[
                      { label: "环境", value: "Production" },
                      { label: "版本", value: "v2.4.1" },
                    ]}
                    onApprove={() => undefined}
                    onReject={() => undefined}
                  />
                  <PlanReview
                    title="审查修复计划"
                    steps={[
                      { id: "scan", label: "扫描失败任务" },
                      { id: "patch", label: "调整超时与重试" },
                      { id: "verify", label: "执行回归验证" },
                    ]}
                    onApprove={() => undefined}
                    onRequestChanges={() => undefined}
                  />
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="demo-section" id="ai-recipes">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">16 / AI 页面配方</span>
                <Heading as="h2" size="lg">
                  从组件到完整页面
                </Heading>
              </div>
              <span className="demo-count">3 套页面组合</span>
            </div>
            <AIWorkspaceRecipes />
          </section>

          <section className="demo-section" id="saas-recipes">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">17 / SaaS 页面配方</span>
                <Heading as="h2" size="lg">
                  从配置到日常运营
                </Heading>
              </div>
              <span className="demo-count">5 套页面组合</span>
            </div>
            <SaaSWorkspaceRecipes />
          </section>

          <section className="demo-section" id="motion-effects">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">15 / 动态效果</span>
                <Heading as="h2" size="lg">
                  让状态具备生命感
                </Heading>
              </div>
              <span className="demo-count">Experimental · 9 类效果</span>
            </div>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Border Beam</CardTitle>
                  <CardDescription>
                    用于长时间加载、AI 输入和关键操作的动态边框，支持旋转与脉冲两类效果。
                  </CardDescription>
                </div>
                <Badge tone="info">MIT</Badge>
              </CardHeader>
              <CardContent>
                <div className="demo-beam-grid">
                  <BorderBeam size="md" colorVariant="ocean" strength={0.72}>
                    <div className="demo-beam-card">
                      <span>大边框</span>
                      <strong>生成运行摘要</strong>
                      <small>正在读取 12 条链路记录</small>
                    </div>
                  </BorderBeam>
                  <BorderBeam size="line" colorVariant="sunset" strength={0.78}>
                    <div className="demo-beam-card">
                      <span>底边光束</span>
                      <strong>搜索知识库</strong>
                      <small>输入框提交后的检索状态</small>
                    </div>
                  </BorderBeam>
                  <BorderBeam size="pulse-outside" colorVariant="mono" strength={0.68}>
                    <div className="demo-beam-card">
                      <span>外发光脉冲</span>
                      <strong>等待审批</strong>
                      <small>用低调方式突出当前卡片</small>
                    </div>
                  </BorderBeam>
                </div>
              </CardContent>
            </Card>

            <Card style={{ marginTop: 16 }}>
              <CardHeader>
                <div>
                  <CardTitle>Thinking Orbs</CardTitle>
                  <CardDescription>
                    九种手绘点阵状态，覆盖搜索、求解、连接、规划、生成和聆听。
                  </CardDescription>
                </div>
                <Badge tone="success" dot>
                  9 种状态
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="demo-thinking-orb-suite">
                  <div className="demo-orb-size-grid" aria-label="Thinking Orb 尺寸矩阵">
                    {thinkingOrbSizes.map(({ size, label, note }) => (
                      <div className="demo-orb-size-cell" data-size={size} key={size}>
                        <ThinkingOrb
                          state="working"
                          size={size}
                          aria-label={`${label}尺寸工作状态`}
                        />
                        <div>
                          <strong>{label}</strong>
                          <span>{size}px</span>
                          <small>{note}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Card className="demo-orb-status-panel">
                    <div className="demo-orb-status-panel__intro">
                      <strong>横版状态</strong>
                      <small>Orb 与本地化状态文字组成胶囊，可按需附带耗时信息。</small>
                    </div>
                    <div className="demo-orb-status-list">
                      {thinkingOrbStatusExamples.map(({ state, size, elapsed }) => (
                        <ThinkingOrbStatus
                          state={state}
                          size={size}
                          elapsed={elapsed}
                          key={state}
                        />
                      ))}
                    </div>
                  </Card>
                  <div className="demo-orb-grid">
                    {thinkingOrbStates.map(({ state, label }) => (
                      <div className="demo-orb-cell" key={state}>
                        <ThinkingOrb state={state} size={64} aria-label={label} />
                        <span>{label}</span>
                        <small>{state}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Grid
              columns="1fr 1fr"
              gap={4}
              className="demo-component-grid"
              style={{ marginTop: 16 }}
            >
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Voice</CardTitle>
                    <CardDescription>
                      随声音抬升的底部光束，可在语音处理阶段汇聚为移动光束。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <VoiceBeam
                    level={voiceLevel}
                    motion={
                      voiceLevel > 0.78 ? { gather: 0.92, heldLevel: voiceLevel } : null
                    }
                    borderRadius={18}
                  >
                    <div className="demo-voice-surface">
                      <span>语音输入</span>
                      <strong>
                        {voiceLevel > 0.78 ? "正在转写…" : "按住说话，或直接文字输入"}
                      </strong>
                    </div>
                  </VoiceBeam>
                  <div className="demo-effect-control">
                    <span>模拟音量</span>
                    <Slider
                      aria-label="模拟音量"
                      value={voiceLevel}
                      min={0}
                      max={1}
                      step={0.01}
                      onValueChange={setVoiceLevel}
                      formatValue={(value) => `${Math.round(value * 100)}%`}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Voice Ring</CardTitle>
                    <CardDescription>
                      语音模式中的频谱光环，支持情绪色彩和声源方向。
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="demo-voice-ring-gallery">
                    {voiceRingMoods.map((mood) => (
                      <div
                        className="demo-voice-ring-cell"
                        data-mood={mood.emotion ?? "neutral"}
                        key={mood.label}
                      >
                        <VoiceRing
                          type="ring"
                          state="listening"
                          size={112}
                          level={voiceLevel}
                          emotion={mood.emotion}
                          aria-label={`${mood.label}语音环，正在聆听`}
                        />
                        <div>
                          <strong>{mood.label}</strong>
                          <span>{mood.description}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="demo-voice-ring-note">
                    <span className="demo-voice-ring-swatch" aria-hidden="true" />
                    <p>
                      未传入 <code>emotion</code> 时显示完整光谱；传入情绪后，
                      光环会平滑过渡到对应的语义颜色。
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Grid>

            <Card style={{ marginTop: 16 }}>
              <CardHeader>
                <div>
                  <CardTitle>Bot Avatars</CardTitle>
                  <CardDescription>
                    8 种 Mono Flat 智能体形象，纯色轮廓与反色眼睛，不含材质、光影或厚度。
                  </CardDescription>
                </div>
                <Badge tone="info">Mono Flat</Badge>
              </CardHeader>
              <CardContent>
                <div className="demo-bot-grid">
                  {botAvatarTypes.map(({ type, label }, index) => (
                    <Surface className="demo-bot-cell" key={type}>
                      <BotAvatar
                        type={type}
                        state={index % 3 === 0 ? "working" : "default"}
                        size={84}
                        aria-label={`${label}智能体`}
                      />
                      <span>{label}</span>
                    </Surface>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card style={{ marginTop: 16 }}>
              <CardHeader>
                <div>
                  <CardTitle>Metal</CardTitle>
                  <CardDescription>
                    WebGL 液态金属，覆盖按钮、圆形操作、文字和徽标。
                  </CardDescription>
                </div>
                <Badge>WebGL</Badge>
              </CardHeader>
              <CardContent>
                <div className="demo-metal-row">
                  <MetalFx preset="silver" variant="button" strength={0.88}>
                    <Button>升级到专业版</Button>
                  </MetalFx>
                  <MetalFx preset="chromatic" variant="circle" strength={0.92}>
                    <Button
                      aria-label="发送消息"
                      style={{ width: 42, height: 42, padding: 0 }}
                    >
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  </MetalFx>
                  <MetalText
                    font="500 28px/1.2 sans-serif"
                    color={isDark ? "#e2e2e2" : "#17181a"}
                    strength={0.9}
                  >
                    Pro
                  </MetalText>
                  <MetalBadge>新增</MetalBadge>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="demo-section" id="image-effects">
            <div className="demo-section-heading">
              <div>
                <span className="demo-eyebrow">16 / 图像效果</span>
                <Heading as="h2" size="lg">
                  让图像从噪声中显影
                </Heading>
              </div>
              <span className="demo-count">Experimental · 3 种预设</span>
            </div>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Image Generation</CardTitle>
                  <CardDescription>
                    像素马赛克在加载、揭示、隐藏与重新生成之间连续过渡。 WebGL
                    不可用或启用减少动态效果时自动转为静态预览。
                  </CardDescription>
                </div>
                <Badge tone="info" dot>
                  {imagePhaseLabels[imagePhase]}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="demo-image-effect">
                  <div className="demo-image-effect__stage" data-phase={imagePhase}>
                    <ImageGeneration
                      ref={imageGenerationRef}
                      preset={imagePreset}
                      images={[
                        docsAsset("image-orbit.svg"),
                        docsAsset("image-structure.svg"),
                      ]}
                      pixelScale={imagePreset === "pixels-organic" ? 2 : 1.8}
                      strength={0.96}
                      respectReducedMotion={false}
                      revealHoldMs={[2800, 4200]}
                      revealFadeOutMs={680}
                      onPhaseChange={handleImagePhaseChange}
                    >
                      <figure className="demo-image-effect__frame">
                        <img
                          src={
                            imagePreset === "pixels-mechanic"
                              ? docsAsset("image-structure.svg")
                              : docsAsset("image-orbit.svg")
                          }
                          alt={
                            imagePreset === "pixels-mechanic"
                              ? "具有金属切面的抽象结构"
                              : "深色空间中的蓝色轨道球体"
                          }
                        />
                        <figcaption>
                          <span>生成预览</span>
                          <strong>研究结构 / 02</strong>
                          <small>1600 × 1000 · 本地素材</small>
                        </figcaption>
                      </figure>
                    </ImageGeneration>
                    {imagePhase !== "visible" && (
                      <div
                        className="demo-image-effect__phase"
                        data-phase={imagePhase}
                        aria-hidden="true"
                      >
                        <span />
                        {imagePhase === "idle"
                          ? "像素加载已就绪 · 点击开始"
                          : imagePhaseLabels[imagePhase]}
                      </div>
                    )}
                  </div>

                  <Card className="demo-image-effect__panel">
                    <div className="demo-image-effect__meta">
                      <span>效果预设</span>
                      <strong>{imagePreset}</strong>
                    </div>
                    <SegmentedControl
                      ariaLabel="图像生成预设"
                      value={imagePreset}
                      onValueChange={(value) =>
                        setImagePreset(value as ImageGenerationPreset)
                      }
                      options={imagePresetOptions}
                    />

                    <div
                      className="demo-image-effect__sequence"
                      aria-label="图像动效阶段"
                    >
                      {(
                        [
                          "loading",
                          "revealing",
                          "visible",
                          "hiding",
                          "regenerating",
                        ] as ImageGenerationPhase[]
                      ).map((phase) => (
                        <span key={phase} data-active={imagePhase === phase || undefined}>
                          {imagePhaseLabels[phase]}
                        </span>
                      ))}
                    </div>

                    <div className="demo-image-effect__actions">
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={imageIsVisible || imageIsTransitioning}
                        onClick={handleReveal}
                      >
                        <Play size={13} aria-hidden="true" />
                        加载并揭示
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={!imageIsVisible}
                        onClick={handleHide}
                      >
                        隐藏图像
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={imageIsTransitioning}
                        onClick={handleRegenerate}
                      >
                        <WandSparkles size={13} aria-hidden="true" />
                        重新生成
                      </Button>
                    </div>

                    <p className="demo-image-effect__hint">
                      首次点击重新生成会先加载图像；图像显示后再点击即可生成下一张。
                    </p>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card id="patterns" style={{ marginTop: 16 }}>
            <CardHeader>
              <div>
                <CardTitle>无顶部栏三级导航</CardTitle>
                <CardDescription>
                  一级图标栏与二级栏目导航组合使用，移动端保留图标栏并打开栏目抽屉。
                </CardDescription>
              </div>
              <Badge tone="info">AppShell + PrimaryNavigation</Badge>
            </CardHeader>
            <CardContent>
              <Card className="demo-shell-preview demo-shell-preview--rail">
                <AppShell
                  primarySidebar={
                    <PrimaryNavigation
                      items={primaryNavigationItems}
                      activeId={primaryNavId}
                      onItemSelect={(item) => setPrimaryNavId(item.id)}
                      header={
                        <span className="demo-primary-navigation__brand">
                          <Orbit size={18} aria-hidden="true" />
                        </span>
                      }
                    />
                  }
                  sidebar={
                    <Sidebar
                      className="demo-nav-shell__sidebar"
                      collapsible={false}
                      header={
                        <strong className="demo-nav-shell__workspace">工作区</strong>
                      }
                    >
                      <NavMenu groups={sidebarGroups} activeId="overview" />
                    </Sidebar>
                  }
                >
                  <div className="demo-nav-shell__content">
                    <PageHeader
                      breadcrumbs={
                        <PageBreadcrumb
                          items={[
                            { label: "Northstar", href: "#overview" },
                            { label: "概览" },
                          ]}
                        />
                      }
                      title="运行概览"
                      description="这个区域由 AppShell 作为主内容入口。"
                      status={
                        <Badge tone="success" dot>
                          正常
                        </Badge>
                      }
                      actions={<Button size="sm">新建运行</Button>}
                    />
                    <div className="demo-nav-shell__placeholder">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </AppShell>
              </Card>
            </CardContent>
          </Card>

          <Card style={{ marginTop: 16 }}>
            <CardHeader>
              <div>
                <CardTitle>经典双导航布局</CardTitle>
                <CardDescription>
                  顶部全局导航与左侧栏目导航组合使用，移动端自动切换为侧栏抽屉。
                </CardDescription>
              </div>
              <Badge tone="info">AppShell classic</Badge>
            </CardHeader>
            <CardContent>
              <Card className="demo-shell-preview demo-shell-preview--classic">
                <AppShell
                  header={
                    <div className="demo-mini-header">
                      <span className="demo-mini-brand">
                        <Orbit size={15} aria-hidden="true" />
                        <strong>Northstar</strong>
                      </span>
                      <NavigationMenu items={globalNavigation} label="示例全局导航" />
                      <CommandPalette
                        showTrigger
                        className="demo-command-trigger"
                        commands={demoCommands}
                      />
                    </div>
                  }
                  sidebar={
                    <Sidebar
                      className="demo-nav-shell__sidebar"
                      header={
                        <strong className="demo-nav-shell__workspace">工作区</strong>
                      }
                    >
                      <NavMenu groups={sidebarGroups} activeId="overview" />
                    </Sidebar>
                  }
                >
                  <div className="demo-nav-shell__content">
                    <PageHeader
                      breadcrumbs={
                        <PageBreadcrumb
                          items={[
                            { label: "Northstar", href: "#overview" },
                            { label: "概览" },
                          ]}
                        />
                      }
                      title="经典导航布局"
                      description="保留顶部全局导航与左侧栏目导航的既有组合。"
                      status={
                        <Badge tone="success" dot>
                          正常
                        </Badge>
                      }
                    />
                    <div className="demo-nav-shell__placeholder">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </AppShell>
              </Card>
            </CardContent>
          </Card>

          <footer className="demo-footer">
            <div className="demo-footer__brand">
              <span className="demo-brand__mark">
                <Box size={16} aria-hidden="true" />
              </span>
              <span>由同一套视觉语言构建。</span>
            </div>
            <div className="demo-footer__meta">
              <span>
                <Braces size={13} aria-hidden="true" /> TypeScript
              </span>
              <span>
                <Layers3 size={13} aria-hidden="true" /> 225 个导出
              </span>
              <span>
                <Check size={13} aria-hidden="true" /> WCAG AA 目标
              </span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
