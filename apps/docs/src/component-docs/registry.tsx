import {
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
  AppShell,
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  DatePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Field,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Icon,
  IconButton,
  Input,
  NumberInput,
  Pagination,
  PageBreadcrumb,
  PasswordInput,
  PeoplePicker,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PrimaryNavigation,
  Progress,
  Prose,
  RadioGroup,
  RadioGroupItem,
  SearchInput,
  SegmentedControl,
  Select,
  Sidebar,
  Skeleton,
  StatusToastStack,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  Textarea,
  Toast,
  ToastDescription,
  ToastTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Upload,
  NavMenu,
  type ControlSize,
  type PeoplePickerOrganization,
} from "@monoform-ui/react/core";
import { Backdrop, MediaBackdrop, Surface } from "@monoform-ui/react";
import { DataGrid, DocumentList, MediaGrid } from "@monoform-ui/react/data";
import {
  BarChart,
  DonutChart,
  LineChart,
  RadialGauge,
  Sparkline,
  type ChartSeries,
} from "@monoform-ui/react/charts";
import {
  AgentInput,
  AICreationInput,
  AIStatusOrb,
  AIStatusPill,
  ApprovalRequest,
  AttachmentList,
  ChatMessage,
  ChatThread,
  Citation,
  ClarificationPrompt,
  ContextMeter,
  EvaluationSummary,
  MessageActions,
  ModelSelector,
  PlanReview,
  ReasoningPanel,
  RunOverview,
  StreamingText,
  SuggestionList,
  ToolCall,
  ToolResult,
  TraceViewer,
  type HarnessTraceSpan,
} from "@monoform-ui/react/ai";
import {
  componentCatalog,
  type ComponentCatalogEntry,
  type ComponentCategory,
} from "@monoform-ui/react/catalog";
import {
  Blocks,
  Database,
  MoreHorizontal,
  Search,
  Settings2,
  Trash2,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { docsAsset } from "../docs-asset";

export type PreviewState = "default" | "disabled" | "loading" | "error" | "empty";

export interface PreviewContext {
  size: ControlSize;
  state: PreviewState;
}

export interface PropRow {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface ComponentDocSpec {
  tier: "A" | "B" | "C";
  generated?: boolean;
  sizes: ControlSize[];
  states: PreviewState[];
  matrix?: boolean;
  render: (context: PreviewContext) => ReactNode;
  props: PropRow[];
  usage: {
    do: string[];
    avoid: string[];
  };
}

const common = {
  className: {
    name: "className",
    type: "string",
    defaultValue: "—",
    description: "附加宿主 class，不覆盖组件内部语义。",
  },
  ariaLabel: {
    name: "aria-label",
    type: "string",
    defaultValue: "本地化默认值",
    description: "显式可访问名称，优先于内置文案。",
  },
};

function aiSpec({
  render,
  props,
  do: usageDo,
  avoid,
  states = ["default"],
  matrix = false,
}: Pick<ComponentDocSpec, "render" | "props"> & {
  do: string[];
  avoid: string[];
  states?: PreviewState[];
  matrix?: boolean;
}): ComponentDocSpec {
  return {
    tier: "B",
    sizes: ["md"],
    states,
    matrix,
    render,
    props,
    usage: { do: usageDo, avoid },
  };
}

const aiComponentDocRegistry: Record<string, ComponentDocSpec> = {
  AIStatusOrb: aiSpec({
    render: () => <AIStatusOrb state="thinking" size={56} />,
    props: [
      {
        name: "state",
        type: "AIStatus",
        defaultValue: "thinking",
        description: "智能体活动状态。",
      },
      { name: "size", type: "number", defaultValue: "32", description: "状态球边长。" },
    ],
    do: ["在智能体状态旁边使用可读文案。"],
    avoid: ["不要把状态球当成按钮或唯一状态说明。"],
  }),
  AIStatusPill: aiSpec({
    render: () => <AIStatusPill state="searching" elapsed="00:12" />,
    props: [
      {
        name: "state",
        type: "AIStatus",
        defaultValue: "thinking",
        description: "状态与语义色调。",
      },
      {
        name: "elapsed",
        type: "string",
        defaultValue: "—",
        description: "可选的已用时间。",
      },
    ],
    do: ["在需要明确状态名称时使用。"],
    avoid: ["不要在同一个状态点旁重复堆叠多个状态标签。"],
  }),
  StreamingText: aiSpec({
    render: () => <StreamingText text="正在分析运行轨迹…" state="streaming" />,
    props: [
      {
        name: "text",
        type: "ReactNode",
        defaultValue: "—",
        description: "流式文本内容。",
      },
      {
        name: "state",
        type: '"streaming" | "complete" | "interrupted"',
        defaultValue: "streaming",
        description: "文本生命周期。",
      },
    ],
    do: ["用于增量到达的回复内容。"],
    avoid: ["不要用流式游标表示普通加载状态。"],
  }),
  AgentInput: aiSpec({
    render: ({ state }) => (
      <AgentInput
        placeholder="描述要执行的任务…"
        disabled={state === "disabled"}
        models={[
          { value: "gpt-5", label: "GPT-5" },
          { value: "deepseek", label: "DeepSeek V4" },
        ]}
        onSubmit={() => undefined}
      />
    ),
    props: [
      { name: "value", type: "string", defaultValue: "—", description: "受控提示词。" },
      {
        name: "models",
        type: "AgentInputOption[]",
        defaultValue: "—",
        description: "可选模型。",
      },
      {
        name: "parameters",
        type: "AgentInputParameter[]",
        defaultValue: "—",
        description: "结构化参数。",
      },
      {
        name: "onSubmit",
        type: "(payload) => void",
        defaultValue: "required",
        description: "提交完整 payload。",
      },
    ],
    states: ["default", "disabled"],
    do: ["用于智能体任务入口。"],
    avoid: ["不要用它替代普通搜索或短文本字段。"],
  }),
  AICreationInput: aiSpec({
    render: ({ state }) => (
      <AICreationInput
        disabled={state === "disabled"}
        loading={state === "loading"}
        models={[
          { value: "seedream-pro", label: "Seedream 5.0 Pro", premium: true },
          { value: "mono-image", label: "Mono Image" },
        ]}
        references={[
          {
            id: "subject-1",
            label: "银色探索者",
            description: "已保存的智能体主体",
          },
        ]}
        cost={{ remaining: 8, total: 9 }}
        onSubmit={() => undefined}
      />
    ),
    props: [
      {
        name: "models",
        type: "AICreationModelOption[]",
        defaultValue: "内置通用模型",
        description: "可选生成模型。",
      },
      {
        name: "references",
        type: "AICreationReferenceOption[]",
        defaultValue: "[]",
        description: "可通过 @ 引用的主体或素材。",
      },
      {
        name: "value",
        type: "AICreationDraft",
        defaultValue: "—",
        description: "受控创作草稿。",
      },
      {
        name: "onSubmit",
        type: "(value: AICreationDraft) => void",
        defaultValue: "required",
        description: "提交完整创作参数。",
      },
    ],
    states: ["default", "disabled", "loading"],
    do: ["用于图片、海报和后续视频等 AI 媒体生成入口。"],
    avoid: ["不要用它替代普通 Agent 任务输入或不含生成参数的文本表单。"],
  }),
  ClarificationPrompt: aiSpec({
    render: ({ state }) => (
      <ClarificationPrompt
        title="选择输出方向"
        description="确认后智能体会继续生成。"
        options={[
          {
            value: "balanced",
            label: "平衡方案",
            description: "兼顾质量与生成速度",
          },
          {
            value: "quality",
            label: "质量优先",
            description: "使用更高分辨率和更多推理步骤",
          },
        ]}
        disabled={state === "disabled"}
        loading={state === "loading"}
        onSubmit={() => undefined}
      />
    ),
    props: [
      {
        name: "mode",
        type: '"single" | "multiple"',
        defaultValue: '"single"',
        description: "单选或多选确认。",
      },
      {
        name: "options",
        type: "ClarificationOption[]",
        defaultValue: "required",
        description: "待确认选项。",
      },
      {
        name: "onSubmit",
        type: "(value) => void",
        defaultValue: "—",
        description: "确认当前选择并继续任务。",
      },
    ],
    states: ["default", "disabled", "loading"],
    do: ["用于智能体缺乏关键决策信息时。"],
    avoid: ["不要用立即执行的建议列表替代参数确认。"],
  }),
  ApprovalRequest: aiSpec({
    render: ({ state }) => (
      <ApprovalRequest
        title="允许执行部署"
        description="智能体将把当前版本发布到生产环境。"
        risk="high"
        items={[
          { label: "环境", value: "Production" },
          { label: "版本", value: "v2.4.1" },
        ]}
        disabled={state === "disabled"}
        loading={state === "loading"}
        onApprove={() => undefined}
        onReject={() => undefined}
      />
    ),
    props: [
      {
        name: "risk",
        type: '"low" | "medium" | "high"',
        defaultValue: '"medium"',
        description: "操作风险等级。",
      },
      {
        name: "status",
        type: '"pending" | "approved" | "rejected"',
        defaultValue: '"pending"',
        description: "当前审批状态。",
      },
      {
        name: "onApprove / onReject",
        type: "() => void | Promise<void>",
        defaultValue: "—",
        description: "批准或拒绝操作。",
      },
    ],
    states: ["default", "disabled", "loading"],
    do: ["用于有副作用或高风险操作的明确授权。"],
    avoid: ["不要只展示 ToolCall 状态就假设用户已经完成授权。"],
  }),
  PlanReview: aiSpec({
    render: ({ state }) => (
      <PlanReview
        title="审查执行计划"
        description="确认步骤后智能体将开始执行。"
        steps={[
          { id: "scan", label: "扫描代码库", description: "定位失败任务相关模块" },
          { id: "patch", label: "生成修复补丁", description: "只修改受影响文件" },
          { id: "verify", label: "运行验证", description: "执行类型检查和单元测试" },
        ]}
        disabled={state === "disabled"}
        loading={state === "loading"}
        onApprove={() => undefined}
        onRequestChanges={() => undefined}
      />
    ),
    props: [
      {
        name: "steps",
        type: "PlanReviewStep[]",
        defaultValue: "required",
        description: "待审查的执行步骤。",
      },
      {
        name: "status",
        type: '"pending" | "approved" | "changes-requested"',
        defaultValue: '"pending"',
        description: "计划审查状态。",
      },
      {
        name: "onApprove / onRequestChanges",
        type: "() => void | Promise<void>",
        defaultValue: "—",
        description: "批准计划或要求调整。",
      },
    ],
    states: ["default", "disabled", "loading"],
    do: ["用于多步骤、有副作用任务的执行前审查。"],
    avoid: ["不要用普通 Stepper 替代 AI 计划审批。"],
  }),
  ModelSelector: aiSpec({
    render: ({ state }) => (
      <ModelSelector
        disabled={state === "disabled"}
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
            description: "数据不离开当前设备",
            contextWindow: "32K",
          },
        ]}
      />
    ),
    props: [
      {
        name: "options",
        type: "ModelSelectorOption[]",
        defaultValue: "required",
        description: "可选模型及能力信息。",
      },
      {
        name: "value / defaultValue",
        type: "string",
        defaultValue: "首个模型",
        description: "当前模型值。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        defaultValue: "—",
        description: "模型切换回调。",
      },
    ],
    states: ["default", "disabled"],
    do: ["用于需要展示上下文窗口或能力差异的模型选择。"],
    avoid: ["模型只有名称时不要制造复杂选择器。"],
  }),
  ContextMeter: aiSpec({
    render: () => <ContextMeter used={72000} limit={128000} reserved={8000} />,
    props: [
      {
        name: "used",
        type: "number",
        defaultValue: "required",
        description: "当前已使用的上下文量。",
      },
      {
        name: "limit",
        type: "number",
        defaultValue: "required",
        description: "上下文上限。",
      },
      {
        name: "reserved",
        type: "number",
        defaultValue: "0",
        description: "为后续回复预留的上下文量。",
      },
    ],
    states: ["default"],
    do: ["用于 AI 对话、Agent 任务和长上下文工作台。"],
    avoid: ["不要用 ContextMeter 替代普通配额或账单进度。"],
  }),
  ChatThread: aiSpec({
    render: () => (
      <ChatThread className="demo-chat-thread">
        <ChatMessage role="user">检查失败运行。</ChatMessage>
        <ChatMessage role="assistant">正在聚合工具调用与错误码。</ChatMessage>
      </ChatThread>
    ),
    props: [
      {
        name: "empty",
        type: "ReactNode",
        defaultValue: "—",
        description: "无消息时的空状态。",
      },
      {
        name: "autoScroll",
        type: "boolean",
        defaultValue: "true",
        description: "新消息出现后自动滚动。",
      },
    ],
    do: ["用于持续追加的对话消息。"],
    avoid: ["不要把静态通知列表放进 ChatThread。"],
  }),
  ChatMessage: aiSpec({
    render: () => (
      <ChatMessage role="assistant" name="Monoform Agent" status="complete">
        已完成失败运行归类。
      </ChatMessage>
    ),
    props: [
      {
        name: "role",
        type: '"user" | "assistant" | "system" | "tool"',
        defaultValue: "assistant",
        description: "消息角色。",
      },
      {
        name: "status",
        type: '"idle" | "streaming" | "complete" | "error"',
        defaultValue: "idle",
        description: "消息状态。",
      },
      {
        name: "actions",
        type: "ReactNode",
        defaultValue: "—",
        description: "消息级操作。",
      },
    ],
    do: ["用角色区分用户、助手、系统和工具消息。"],
    avoid: ["不要把每条消息都包进额外 Card。"],
  }),
  MessageActions: aiSpec({
    render: () => (
      <MessageActions
        content="已完成失败运行归类。"
        onRetry={() => undefined}
        onFeedback={() => undefined}
      />
    ),
    props: [
      { name: "content", type: "string", defaultValue: "—", description: "复制内容。" },
      {
        name: "onRetry",
        type: "() => void",
        defaultValue: "—",
        description: "重新生成回调。",
      },
      {
        name: "onFeedback",
        type: "(feedback) => void",
        defaultValue: "—",
        description: "消息评价回调。",
      },
    ],
    do: ["放在单条消息内容之后。"],
    avoid: ["不要在消息仍在生成时提供冲突操作。"],
  }),
  ReasoningPanel: aiSpec({
    render: () => (
      <ReasoningPanel
        defaultOpen
        title="分析失败链路"
        status="complete"
        duration="4.2 秒"
      >
        对比错误码、工具耗时和重试记录，定位共同原因。
      </ReasoningPanel>
    ),
    props: [
      {
        name: "status",
        type: '"thinking" | "complete" | "error"',
        defaultValue: "complete",
        description: "推理状态。",
      },
      { name: "open", type: "boolean", defaultValue: "—", description: "受控展开状态。" },
      {
        name: "duration",
        type: "ReactNode",
        defaultValue: "—",
        description: "已完成耗时。",
      },
    ],
    do: ["用于需要按需查看的推理摘要。"],
    avoid: ["不要隐藏必须始终可见的风险说明。"],
  }),
  ToolCall: aiSpec({
    render: () => (
      <ToolCall
        name="search_runs"
        title="检索失败运行"
        status="complete"
        parameters={{ 时间范围: "最近 24 小时", 状态: "失败" }}
      >
        <ToolResult status="success" title="找到 7 条记录" output="5 × tool_timeout" />
      </ToolCall>
    ),
    props: [
      {
        name: "name",
        type: "string",
        defaultValue: "required",
        description: "工具标识。",
      },
      {
        name: "status",
        type: "AgentToolStatus",
        defaultValue: "running",
        description: "工具执行状态。",
      },
      {
        name: "parameters",
        type: "Record<string, ReactNode>",
        defaultValue: "—",
        description: "调用参数。",
      },
    ],
    do: ["展示工具调用意图和状态。"],
    avoid: ["不要把普通文本步骤伪装成工具调用。"],
  }),
  ToolResult: aiSpec({
    render: () => (
      <ToolResult
        status="success"
        title="检索完成"
        output="最近 24 小时发现 7 条失败记录。"
      />
    ),
    props: [
      {
        name: "status",
        type: '"running" | "success" | "error"',
        defaultValue: "success",
        description: "结果状态。",
      },
      { name: "output", type: "ReactNode", defaultValue: "—", description: "结果内容。" },
      {
        name: "onRetry",
        type: "() => void",
        defaultValue: "—",
        description: "错误状态的重试入口。",
      },
    ],
    do: ["在 ToolCall 内展示执行结果。"],
    avoid: ["不要用成功状态掩盖部分失败。"],
  }),
  RunOverview: aiSpec({
    render: ({ state }) => (
      <RunOverview
        title="检索策略回归评测"
        status={state === "error" ? "failed" : state === "loading" ? "queued" : "running"}
        runId="run-241"
        model="GPT-5"
        startedAt="10:42"
        completedCases={state === "empty" ? 0 : 12}
        totalCases={24}
        progress={state === "empty" ? 0 : 50}
        metrics={[
          { id: "pass", label: "通过率", value: "83%" },
          { id: "latency", label: "P95 延迟", value: "4.2s" },
        ]}
        actions={
          <Button size="sm" disabled={state === "disabled"}>
            暂停运行
          </Button>
        }
      />
    ),
    props: [
      {
        name: "status",
        type: "HarnessRunStatus",
        defaultValue: "running",
        description: "排队、运行、暂停、完成、失败、取消或待复核状态。",
      },
      {
        name: "progress",
        type: "number",
        defaultValue: "—",
        description: "0–100 的运行进度；也可由 completedCases/totalCases 推导。",
      },
      {
        name: "metrics",
        type: "RunOverviewMetric[]",
        defaultValue: "[]",
        description: "运行级指标摘要。",
      },
      {
        name: "actions",
        type: "ReactNode",
        defaultValue: "—",
        description: "运行操作入口，由调用方提供 Button 等组件。",
      },
    ],
    do: ["用一个模块集中表达运行身份、状态、进度和关键指标。"],
    avoid: ["不要让组件自行请求运行状态或建立 WebSocket。"],
  }),
  TraceViewer: aiSpec({
    render: ({ state }) => (
      <TraceViewer
        aria-label="回归评测执行 Trace"
        spans={state === "empty" ? [] : harnessTraceSpans}
        loading={state === "loading"}
        defaultSelectedId="search"
      />
    ),
    props: [
      {
        name: "spans",
        type: "HarnessTraceSpan[]",
        defaultValue: "required",
        description: "嵌套的 Agent、模型、工具、检索和审批跨度。",
      },
      {
        name: "selectedId/defaultSelectedId",
        type: "string",
        defaultValue: "—",
        description: "受控或非受控的当前跨度。",
      },
      {
        name: "onSelectedIdChange",
        type: "(spanId, span) => void",
        defaultValue: "—",
        description: "选择跨度或移动端返回列表。",
      },
      {
        name: "expandedIds/defaultExpandedIds",
        type: "string[]",
        defaultValue: "roots",
        description: "受控或非受控展开跨度集合。",
      },
    ],
    do: ["桌面使用树与详情，移动端使用先选跨度再查看详情。"],
    avoid: ["不要把扁平日志伪装成 Trace，或让组件自行轮询后端。"],
    states: ["default", "loading", "empty", "error"],
  }),
  EvaluationSummary: aiSpec({
    render: ({ state }) => (
      <EvaluationSummary
        status={
          state === "error" ? "failed" : state === "disabled" ? "skipped" : "warning"
        }
        title="工具调用稳定性"
        description="最近一轮 24 个用例的评测结果。"
        primaryScore={{ value: 83 }}
        metrics={[
          { id: "cases", label: "通过", value: 20 },
          { id: "failed", label: "失败", value: 4 },
        ]}
        reason={state === "error" ? "检索工具在 4 个用例中触发超时。" : undefined}
      />
    ),
    props: [
      {
        name: "status",
        type: "HarnessEvaluationStatus",
        defaultValue: "passed",
        description: "通过、失败、警告或跳过。",
      },
      {
        name: "primaryScore",
        type: "{ value: number; max?: number; label?: ReactNode }",
        defaultValue: "—",
        description: "轻量主分数摘要。",
      },
      {
        name: "metrics",
        type: "EvaluationMetric[]",
        defaultValue: "[]",
        description: "通过数、失败数或其他轻量指标。",
      },
      {
        name: "reason",
        type: "ReactNode",
        defaultValue: "—",
        description: "失败或警告原因。",
      },
    ],
    do: ["用于单个 case 或单轮运行的轻量结果摘要。"],
    avoid: ["不要把它扩展成评分器编辑或完整 Baseline 对比工作台。"],
  }),
  Citation: aiSpec({
    render: () => (
      <Citation
        index={1}
        title="失败诊断手册"
        source="内部知识库"
        locator="第 3 节"
        href="#component/Citation"
      />
    ),
    props: [
      {
        name: "index",
        type: "number",
        defaultValue: "required",
        description: "引用编号。",
      },
      {
        name: "title",
        type: "ReactNode",
        defaultValue: "required",
        description: "来源标题。",
      },
      { name: "href", type: "string", defaultValue: "—", description: "来源地址。" },
    ],
    do: ["引用必须对应用户可验证的真实来源。"],
    avoid: ["不要用装饰性链接伪装引用。"],
  }),
  AttachmentList: aiSpec({
    render: () => (
      <AttachmentList
        files={[
          { id: "a", name: "failed-runs.json", type: "JSON", size: "128 KB" },
          {
            id: "b",
            name: "policy.md",
            type: "Markdown",
            size: "12 KB",
            status: "uploading",
            progress: 60,
          },
        ]}
      />
    ),
    props: [
      {
        name: "files",
        type: "AgentAttachment[]",
        defaultValue: "required",
        description: "附件数据。",
      },
      {
        name: "onRemove",
        type: "(file) => void",
        defaultValue: "—",
        description: "移除回调。",
      },
    ],
    do: ["展示对话上下文中的文件。"],
    avoid: ["不要把它当作完整上传表单。"],
  }),
  SuggestionList: aiSpec({
    render: () => (
      <SuggestionList
        suggestions={[
          {
            id: "sort",
            label: "按影响排序",
            description: "查看受影响用户",
            onSelect: () => undefined,
          },
          {
            id: "fix",
            label: "生成修复清单",
            description: "输出负责人和耗时",
            onSelect: () => undefined,
          },
        ]}
      />
    ),
    props: [
      {
        name: "suggestions",
        type: "AgentSuggestion[]",
        defaultValue: "required",
        description: "可立即执行的后续建议。",
      },
      {
        name: "title",
        type: "ReactNode",
        defaultValue: "建议追问",
        description: "建议组标题。",
      },
    ],
    do: ["用于回答之后的下一步动作。"],
    avoid: ["不要用它替代需要选择、确认和回传结构化值的澄清表单。"],
  }),
};

function ToastExample() {
  const [open, setOpen] = useState(false);
  return (
    <div className="demo-doc-preview-row">
      <Button onClick={() => setOpen(true)}>显示通知</Button>
      <Toast
        open={open}
        onOpenChange={setOpen}
        duration={Number.POSITIVE_INFINITY}
        className="demo-doc-toast"
      >
        <ToastTitle>策略已保存</ToastTitle>
        <ToastDescription>新的访问规则已生效。</ToastDescription>
      </Toast>
    </div>
  );
}

function StatusToastExample() {
  return (
    <div className="demo-status-toast-stage">
      <StatusToastStack
        items={[
          {
            id: "success",
            tone: "success",
            title: "部署完成",
            message: "生产环境已切换到新版本。",
            duration: Number.POSITIVE_INFINITY,
          },
          {
            id: "error",
            tone: "error",
            title: "连接失败",
            message: "请检查凭据或网络配置。",
            duration: Number.POSITIVE_INFINITY,
          },
          {
            id: "warning",
            tone: "warning",
            title: "配额接近上限",
            message: "本月剩余 8% 的请求额度。",
            duration: Number.POSITIVE_INFINITY,
          },
          {
            id: "info",
            tone: "info",
            title: "策略已同步",
            message: "更改将在下一轮运行中生效。",
            duration: Number.POSITIVE_INFINITY,
          },
        ]}
      />
    </div>
  );
}

const option = (value: string, label: string) => ({ value, label });
const selectOptions = [
  option("ready", "已就绪"),
  option("running", "运行中"),
  option("failed", "失败"),
];
const dataRows = [
  { id: "run-0184", name: "策略复核", status: "运行中" },
  { id: "run-0183", name: "代码库扫描", status: "已完成" },
];
const dataColumns = [
  { accessorKey: "name", header: "任务" },
  {
    accessorKey: "status",
    header: "状态",
    cell: ({ row }: { row: { original: { status: string } } }) => (
      <Badge tone={row.original.status === "失败" ? "danger" : "success"} dot>
        {row.original.status}
      </Badge>
    ),
  },
];

const harnessTraceSpans: HarnessTraceSpan[] = [
  {
    id: "agent",
    name: "回归评测",
    title: "执行评测用例",
    type: "agent",
    status: "warning",
    offsetMs: 0,
    durationMs: 2480,
    input: "验证检索工具在超时场景下的恢复能力。",
    output: "24 个用例中 20 个通过。",
    children: [
      {
        id: "model",
        name: "gpt-5",
        title: "生成执行计划",
        type: "model",
        status: "success",
        offsetMs: 120,
        durationMs: 780,
        output: "先查询失败运行，再验证重试策略。",
        attributes: [{ id: "tokens", label: "Tokens", value: "1,204" }],
      },
      {
        id: "search",
        name: "search_runs",
        title: "检索失败运行",
        type: "tool",
        status: "error",
        offsetMs: 980,
        durationMs: 620,
        input: '{"status":"failed","window":"24h"}',
        output: "5 × tool_timeout",
        error: "检索工具在 620ms 后超时。",
        events: [
          {
            id: "timeout",
            title: "工具超时",
            description: "自动重试一次后仍未恢复。",
            timestamp: "+620ms",
            status: "error",
          },
        ],
      },
    ],
  },
];

const peoplePickerOrganizations: PeoplePickerOrganization[] = [
  {
    id: "product",
    name: "产品与设计",
    memberCount: 2,
    members: [
      { id: "lin", name: "林屿", description: "产品负责人" },
      { id: "qiao", name: "乔安", description: "交互设计" },
    ],
    children: [
      {
        id: "design-systems",
        name: "设计系统",
        members: [{ id: "mira", name: "Mira Chen", description: "Design systems" }],
      },
    ],
  },
  {
    id: "engineering",
    name: "工程",
    memberCount: 1,
    members: [{ id: "noah", name: "Noah Li", description: "平台工程" }],
    children: [
      {
        id: "runtime",
        name: "运行时",
        members: [{ id: "sana", name: "Sana Wu", description: "Agent runtime" }],
      },
    ],
  },
];

const chartTrendSeries: ChartSeries[] = [
  {
    id: "requests",
    label: "请求量",
    points: [
      { x: "2026-11-25", y: 820 },
      { x: "2026-11-26", y: 932 },
      { x: "2026-11-27", y: 901 },
      { x: "2026-11-28", y: 1134 },
      { x: "2026-11-29", y: 1088 },
      { x: "2026-11-30", y: 1260 },
    ],
  },
  {
    id: "errors",
    label: "错误量",
    semanticTone: "danger",
    points: [
      { x: "2026-11-25", y: 88 },
      { x: "2026-11-26", y: 72 },
      { x: "2026-11-27", y: 64 },
      { x: "2026-11-28", y: 58 },
      { x: "2026-11-29", y: 42 },
      { x: "2026-11-30", y: 37 },
    ],
  },
];

const chartComparisonSeries: ChartSeries[] = [
  {
    id: "platform",
    label: "平台团队",
    points: [
      { x: "Web", y: 42 },
      { x: "API", y: 68 },
      { x: "CLI", y: 24 },
    ],
  },
  {
    id: "security",
    label: "安全团队",
    points: [
      { x: "Web", y: 28 },
      { x: "API", y: 46 },
      { x: "CLI", y: 18 },
    ],
  },
];

const chartCommonProps: PropRow[] = [
  {
    name: "aria-label",
    type: "string",
    defaultValue: "required",
    description: "图表可访问名称。",
  },
  {
    name: "height",
    type: "number",
    defaultValue: "组件默认值",
    description: "图表绘图区高度。",
  },
  {
    name: "loading",
    type: "boolean",
    defaultValue: "false",
    description: "显示加载状态。",
  },
  {
    name: "emptyMessage",
    type: "ReactNode",
    defaultValue: "本地化文案",
    description: "空数据状态标题。",
  },
  {
    name: "formatValue",
    type: "(value, point?) => string",
    defaultValue: "Intl.NumberFormat",
    description: "数值格式化函数。",
  },
  common.className,
];

const buttonProps: PropRow[] = [
  {
    name: "variant",
    type: '"primary" | "secondary" | "ghost" | "danger"',
    defaultValue: '"secondary"',
    description: "视觉层级与语义强度。",
  },
  {
    name: "size",
    type: '"sm" | "md" | "lg"',
    defaultValue: "density",
    description: "显式覆盖当前密度。",
  },
  {
    name: "loading",
    type: "boolean",
    defaultValue: "false",
    description: "禁用交互并显示加载指示。",
  },
  common.className,
];

export const componentDocRegistry: Record<string, ComponentDocSpec> = {
  Prose: {
    tier: "B",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "size",
        type: '"sm" | "md"',
        defaultValue: '"md"',
        description: "长文基础字号和行高。",
      },
      {
        name: "indent",
        type: "boolean",
        defaultValue: "false",
        description: "为段落启用首行缩进。",
      },
      common.className,
    ],
    usage: {
      do: ["用于连续正文、帮助内容和文档段落。"],
      avoid: ["不要用 Prose 包裹表单标签、表格或短状态文本。"],
    },
    render: () => (
      <Prose>
        <h2>运行策略</h2>
        <p>Monoform 统一正文行高、段落间距和最大阅读宽度，让长内容保持稳定节奏。</p>
        <p>代码、引用和列表沿用同一套排版令牌，不需要逐段手写样式。</p>
      </Prose>
    ),
  },
  Icon: {
    tier: "B",
    sizes: ["sm", "md", "lg"],
    states: ["default"],
    props: [
      {
        name: "icon",
        type: "LucideIcon",
        defaultValue: "required",
        description: "要渲染的 Lucide 图标组件。",
      },
      {
        name: "size",
        type: '"xs" | "sm" | "md" | "lg" | "xl"',
        defaultValue: '"md"',
        description: "标准图标尺寸。",
      },
      {
        name: "label",
        type: "string",
        defaultValue: "—",
        description: "独立语义名称；省略时为装饰性图标。",
      },
    ],
    usage: {
      do: ["装饰图标省略 label；独立语义图标提供 label。"],
      avoid: ["不要让 Icon 自己承担点击操作，交互使用 IconButton。"],
    },
    render: ({ size }) => (
      <div className="demo-doc-preview-row">
        <Icon icon={Search} size={size} label="搜索" />
        <Icon icon={Search} size={size} />
      </div>
    ),
  },
  Backdrop: {
    tier: "B",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "preset",
        type: '"none" | "ambient" | "grid" | "grain"',
        defaultValue: '"none"',
        description: "无图片的画布、环境光或低对比结构层。",
      },
      {
        name: "intensity",
        type: "BackgroundIntensity",
        defaultValue: '"subtle"',
        description: "背景图案与光晕强度。",
      },
      {
        name: "motion",
        type: '"static" | "drift"',
        defaultValue: '"static"',
        description: "仅 ambient 支持的可选缓慢漂移。",
      },
      common.className,
      common.ariaLabel,
    ],
    usage: {
      do: [
        "默认使用 none，只在需要强调的区域使用 ambient。",
        "让网格和环境光在内容区边缘自然淡出。",
      ],
      avoid: ["不要在数据表和表单正文后方启用漂移动画。"],
    },
    render: () => (
      <div className="demo-doc-background-preview">
        <Backdrop preset="ambient" intensity="medium" motion="drift" mask="edges" />
        <div>
          <strong>运行空间</strong>
          <span>单一环境光建立空间层级，内容保持清晰。</span>
        </div>
      </div>
    ),
  },
  Surface: {
    tier: "B",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "preset",
        type: "SurfacePreset",
        defaultValue: '"plain"',
        description: "模块或组件表面的视觉处理。",
      },
      {
        name: "intensity",
        type: "BackgroundIntensity",
        defaultValue: '"subtle"',
        description: "纹理与高光强度。",
      },
      common.className,
    ],
    usage: {
      do: ["用 plain 或 raised 承载正文、表单和数据。"],
      avoid: ["不要在普通数据卡片上使用 glass、模糊或纹理。"],
    },
    render: () => (
      <Surface preset="raised" intensity="medium" className="demo-doc-surface-preview">
        <span>Raised surface</span>
        <strong>运行摘要</strong>
        <p>实色表面与方向边框建立层级，不使用外投影。</p>
      </Surface>
    ),
  },
  MediaBackdrop: {
    tier: "B",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "overlay",
        type: "MediaBackdropOverlay",
        defaultValue: '"gradient"',
        description: "内容对比度遮罩。",
      },
      {
        name: "src / darkSrc / lightSrc",
        type: "string",
        defaultValue: "—",
        description: "自定义静态背景图来源。",
      },
      {
        name: "focalPoint",
        type: "CSS object-position",
        defaultValue: '"center"',
        description: "移动端裁切时的视觉焦点。",
      },
    ],
    usage: {
      do: ["使用真实产品截图或品牌自有媒体。", "为浅色与深色模式分别提供合适来源。"],
      avoid: ["不要在密集数据行后方使用装饰图片。", "不要依赖旧的精选科技插画预设。"],
    },
    render: () => (
      <MediaBackdrop
        src={docsAsset("media-backdrop-product.webp")}
        overlay="strong"
        priority
        className="demo-doc-media-preview"
      >
        <span>MONOFORM / PRODUCT SURFACE</span>
        <strong>让真实产品成为主视觉</strong>
        <p>媒体只负责衬托内容，不再替代产品证明。</p>
      </MediaBackdrop>
    ),
  },
  Button: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "loading"],
    props: buttonProps,
    usage: {
      do: ["一屏只保留一个主要操作。", "破坏性操作使用 danger。"],
      avoid: ["不要用 ghost 承担不可逆操作。", "不要在按钮中塞入多层链接。"],
    },
    render: ({ state, size }) => (
      <div className="demo-doc-preview-row">
        <Button
          variant="primary"
          size={size}
          loading={state === "loading"}
          disabled={state === "disabled"}
        >
          保存更改
        </Button>
        <Button variant="secondary" size={size} disabled={state === "disabled"}>
          取消
        </Button>
        <Button variant="danger" size={size} disabled={state === "disabled"}>
          删除
        </Button>
      </div>
    ),
  },
  IconButton: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "loading"],
    props: [
      {
        name: "label",
        type: "string",
        defaultValue: "required",
        description: "图标的可访问名称。",
      },
      ...buttonProps.filter((item) => item.name !== "loading"),
    ],
    usage: {
      do: ["使用常见、明确的图标。", "始终提供 label。"],
      avoid: ["不要用图标按钮承载主要业务操作。"],
    },
    render: ({ state, size }) => (
      <IconButton
        label="更多操作"
        size={size}
        loading={state === "loading"}
        disabled={state === "disabled"}
      >
        <MoreHorizontal size={16} />
      </IconButton>
    ),
  },
  SegmentedControl: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled"],
    props: [
      {
        name: "options",
        type: "SegmentedOption<T>[]",
        defaultValue: "required",
        description: "选项集合。",
      },
      {
        name: "value/defaultValue",
        type: "T",
        defaultValue: "first option",
        description: "支持受控与非受控。",
      },
      {
        name: "onValueChange",
        type: "(value: T) => void",
        defaultValue: "—",
        description: "选择变化回调。",
      },
      common.ariaLabel,
    ],
    usage: {
      do: ["用于同层级视图切换。", "选项数量控制在 2–5 个。"],
      avoid: ["不要用于提交表单值。"],
    },
    render: ({ state, size }) => (
      <SegmentedControl
        aria-label="视图模式"
        size={size}
        defaultValue="list"
        options={[
          option("list", "列表"),
          option("grid", "网格"),
          option("board", "看板"),
        ]}
        disabled={state === "disabled"}
      />
    ),
  },
  Input: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "error"],
    props: [
      {
        name: "invalid",
        type: "boolean",
        defaultValue: "false",
        description: "错误边框与 aria-invalid。",
      },
      {
        name: "size",
        type: "ControlSize",
        defaultValue: "density",
        description: "显式控件尺寸。",
      },
      common.className,
      {
        ...common.ariaLabel,
        name: "placeholder",
        description: "输入占位文案；应与可访问名称配合。",
      },
    ],
    usage: {
      do: ["在 Field 中提供可见标签。", "错误文案指出修复方式。"],
      avoid: ["不要只依赖占位符作为标签。"],
    },
    render: ({ state, size }) => (
      <Input
        aria-label="工作区名称"
        placeholder="例如 northstar"
        size={size}
        disabled={state === "disabled"}
        invalid={state === "error"}
        defaultValue={state === "error" ? "INVALID NAME" : "northstar"}
      />
    ),
  },
  Textarea: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "error"],
    props: [
      {
        name: "invalid",
        type: "boolean",
        defaultValue: "false",
        description: "错误状态。",
      },
      {
        name: "size",
        type: "ControlSize",
        defaultValue: "density",
        description: "控件字号与内边距。",
      },
    ],
    usage: {
      do: ["适合多行说明和备注。", "显示字符数时说明上限。"],
      avoid: ["不要用于短文本字段。"],
    },
    render: ({ state, size }) => (
      <Textarea
        aria-label="变更说明"
        size={size}
        disabled={state === "disabled"}
        invalid={state === "error"}
        defaultValue="将发布策略切换为双人审批。"
      />
    ),
  },
  SearchInput: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled"],
    props: [
      {
        name: "onValueChange",
        type: "(value: string) => void",
        defaultValue: "—",
        description: "搜索文本变化。",
      },
      {
        name: "onClear",
        type: "() => void",
        defaultValue: "—",
        description: "清空回调。",
      },
      common.ariaLabel,
    ],
    usage: {
      do: ["提供清晰搜索范围。", "保留用户输入。"],
      avoid: ["不要自动提交每次击键。"],
    },
    render: ({ state, size }) => (
      <SearchInput
        aria-label="搜索运行"
        size={size}
        disabled={state === "disabled"}
        defaultValue="策略"
      />
    ),
  },
  PasswordInput: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "error"],
    props: [
      {
        name: "visibleLabel",
        type: "string",
        defaultValue: "localized",
        description: "显示密码按钮名称。",
      },
      {
        name: "hiddenLabel",
        type: "string",
        defaultValue: "localized",
        description: "隐藏密码按钮名称。",
      },
      common.className,
    ],
    usage: {
      do: ["让用户主动显示密码。", "保持自动填充兼容。"],
      avoid: ["不要自动显示密码。"],
    },
    render: ({ state, size }) => (
      <PasswordInput
        aria-label="服务令牌"
        size={size}
        disabled={state === "disabled"}
        invalid={state === "error"}
        defaultValue="mf-preview-token"
      />
    ),
  },
  NumberInput: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "error"],
    props: [
      {
        name: "min/max/step",
        type: "number",
        defaultValue: "—",
        description: "数值约束。",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        defaultValue: "—",
        description: "受控变化回调。",
      },
      common.ariaLabel,
    ],
    usage: {
      do: ["为数值设置边界。", "说明单位。"],
      avoid: ["不要隐藏即时校验。"],
    },
    render: ({ state, size }) => (
      <NumberInput
        aria-label="并发数量"
        size={size}
        min={1}
        max={32}
        defaultValue={4}
        disabled={state === "disabled"}
        invalid={state === "error"}
      />
    ),
  },
  Field: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "error"],
    props: [
      {
        name: "label",
        type: "ReactNode",
        defaultValue: "—",
        description: "可见字段标签。",
      },
      { name: "hint", type: "ReactNode", defaultValue: "—", description: "帮助文本。" },
      {
        name: "error",
        type: "ReactNode",
        defaultValue: "—",
        description: "错误文本并建立 aria-describedby。",
      },
    ],
    usage: {
      do: ["一个字段只表达一个任务。", "帮助与错误同时可读。"],
      avoid: ["不要让标签和占位符矛盾。"],
    },
    render: ({ state, size }) => (
      <Field
        label="工作区名称"
        hint="用于 URL 和 API。"
        error={state === "error" ? "名称只能包含小写字母、数字和连字符。" : undefined}
        required
      >
        <Input size={size} disabled={state === "disabled"} defaultValue="northstar" />
      </Field>
    ),
  },
  PeoplePicker: {
    tier: "B",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "empty"],
    props: [
      {
        name: "mode",
        type: '"single" | "multiple"',
        defaultValue: '"single"',
        description: "选择一名或多名人员。",
      },
      {
        name: "data",
        type: "PeoplePickerDataSource",
        defaultValue: "required",
        description: "组织树、人员及可选的异步加载与搜索适配器。",
      },
      {
        name: "value/defaultValue",
        type: "string | string[]",
        defaultValue: "—",
        description: "单选人员 ID 或多选人员 ID 数组。",
      },
      {
        name: "onValueChange",
        type: "(value) => void",
        defaultValue: "—",
        description: "多选在确认后提交，单选在选择人员后立即提交。",
      },
      {
        name: "maxSelected",
        type: "number",
        defaultValue: "—",
        description: "多选模式下允许提交的最大人数。",
      },
      common.className,
      common.ariaLabel,
    ],
    usage: {
      do: ["用组织路径帮助用户区分同名人员。", "多选使用明确的确认和取消边界。"],
      avoid: [
        "不要把组织 ID 和人员 ID 混在同一个返回值中。",
        "不要在懒加载数据源缺少远程搜索时暗示搜索覆盖全部人员。",
      ],
    },
    render: ({ state, size }) => (
      <div className="demo-doc-preview-stack">
        <PeoplePicker
          aria-label="选择任务负责人"
          size={size}
          disabled={state === "disabled"}
          data={{ organizations: peoplePickerOrganizations }}
          defaultValue="qiao"
        />
        <PeoplePicker
          aria-label="选择协作成员"
          mode="multiple"
          size={size}
          disabled={state === "disabled"}
          data={{
            organizations: state === "empty" ? [] : peoplePickerOrganizations,
          }}
          defaultValue={["qiao", "noah"]}
        />
      </div>
    ),
  },
  Checkbox: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled"],
    props: [
      {
        name: "checked/defaultChecked",
        type: "boolean | 'indeterminate'",
        defaultValue: "false",
        description: "选择状态。",
      },
      {
        name: "onCheckedChange",
        type: "(value) => void",
        defaultValue: "—",
        description: "状态回调。",
      },
      common.ariaLabel,
    ],
    usage: { do: ["使用明确布尔文案。"], avoid: ["不要用复选框触发即时不可逆操作。"] },
    render: ({ state, size }) => (
      <Checkbox size={size} defaultChecked disabled={state === "disabled"}>
        需要双人审批
      </Checkbox>
    ),
  },
  CheckboxGroup: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled"],
    props: [
      {
        name: "options",
        type: "CheckboxGroupOption[]",
        defaultValue: "required",
        description: "选项集合。",
      },
      {
        name: "direction",
        type: '"vertical" | "horizontal"',
        defaultValue: '"vertical"',
        description: "布局方向。",
      },
      {
        name: "value/defaultValue",
        type: "string[]",
        defaultValue: "[]",
        description: "受控或非受控选择。",
      },
    ],
    usage: { do: ["选项较多时采用垂直布局。"], avoid: ["不要伪造全选父子关系。"] },
    render: ({ state, size }) => (
      <CheckboxGroup
        label="权限"
        size={size}
        disabled={state === "disabled"}
        defaultValue={["read"]}
        options={[
          { value: "read", label: "读取", description: "查看运行记录。" },
          { value: "write", label: "写入", description: "修改配置。" },
        ]}
      />
    ),
  },
  RadioGroup: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled"],
    props: [
      {
        name: "value/defaultValue",
        type: "string",
        defaultValue: "—",
        description: "当前选项。",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        defaultValue: "—",
        description: "变化回调。",
      },
    ],
    usage: { do: ["用于互斥选择。"], avoid: ["不要提供过少或过多同层选项。"] },
    render: ({ state, size }) => (
      <RadioGroup size={size} defaultValue="team" disabled={state === "disabled"}>
        <RadioGroupItem
          size={size}
          value="personal"
          label="个人"
          description="仅保留本地视图。"
        />
        <RadioGroupItem
          size={size}
          value="team"
          label="团队"
          description="共享视图与审计历史。"
        />
      </RadioGroup>
    ),
  },
  Switch: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled"],
    props: [
      {
        name: "checked/defaultChecked",
        type: "boolean",
        defaultValue: "false",
        description: "开关状态。",
      },
      {
        name: "onCheckedChange",
        type: "(value: boolean) => void",
        defaultValue: "—",
        description: "变化回调。",
      },
      common.ariaLabel,
    ],
    usage: {
      do: ["用于立即生效的设置。"],
      avoid: ["不要在提交表单时使用开关伪装复选框。"],
    },
    render: ({ state, size }) => (
      <Switch
        size={size}
        defaultChecked
        disabled={state === "disabled"}
        aria-label="实时同步"
      />
    ),
  },
  Select: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "error"],
    props: [
      {
        name: "options",
        type: "SelectOption[]",
        defaultValue: "required",
        description: "选项集合。",
      },
      {
        name: "value/defaultValue",
        type: "string",
        defaultValue: "—",
        description: "单值选择。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "localized",
        description: "未选择提示。",
      },
      {
        name: "width",
        type: '"full" | "auto"',
        defaultValue: '"auto"',
        description:
          "裸 Select 默认 auto；Field 内的 Select 自动使用 full，显式 width 优先。",
      },
    ],
    usage: {
      do: ["超过少量选项时使用搜索型组件。"],
      avoid: ["不要用占位符替代字段标签。"],
    },
    render: ({ state, size }) => (
      <Select
        aria-label="运行状态"
        size={size}
        disabled={state === "disabled"}
        aria-invalid={state === "error"}
        options={selectOptions}
        defaultValue="ready"
      />
    ),
  },
  Badge: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default"],
    props: [
      {
        name: "tone",
        type: "semantic tone",
        defaultValue: '"neutral"',
        description: "语义颜色。",
      },
      {
        name: "dot",
        type: "boolean",
        defaultValue: "false",
        description: "显示状态点。",
      },
    ],
    usage: { do: ["用短词描述状态。"], avoid: ["不要让颜色成为唯一信息。"] },
    render: ({ size }) => (
      <div className="demo-doc-preview-row">
        <Badge size={size} tone="success" dot>
          运行中
        </Badge>
        <Badge size={size} tone="warning" dot>
          待审批
        </Badge>
        <Badge size={size} tone="danger" dot>
          失败
        </Badge>
      </div>
    ),
  },
  Tag: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default"],
    props: [
      {
        name: "onRemove",
        type: "() => void",
        defaultValue: "—",
        description: "显示移除按钮。",
      },
      {
        name: "removeLabel",
        type: "string",
        defaultValue: "localized",
        description: "移除按钮名称。",
      },
    ],
    usage: { do: ["标签内容保持短小。"], avoid: ["不要在标签中放主要操作。"] },
    render: ({ size }) => (
      <div className="demo-doc-preview-row">
        <Tag size={size}>生产环境</Tag>
        <Tag size={size} onRemove={() => undefined}>
          已复核
        </Tag>
      </div>
    ),
  },
  Avatar: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default"],
    props: [
      {
        name: "fallback",
        type: "string",
        defaultValue: "required",
        description: "无图片时文字。",
      },
      {
        name: "status",
        type: '"online" | "busy" | "offline"',
        defaultValue: "—",
        description: "用户状态。",
      },
    ],
    usage: { do: ["无图片时保留稳定首字母。"], avoid: ["不要伪造用户在线状态。"] },
    render: ({ size }) => <Avatar size={size} fallback="SJ" status="online" />,
  },
  Card: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "children",
        type: "ReactNode",
        defaultValue: "—",
        description: "配合 Header、Content、Footer 组合。",
      },
      common.className,
    ],
    usage: {
      do: [
        "一个 Card 只承载一个主要内容任务。",
        "边框、18px 圆角和渐变角线由 Card 自身管理。",
      ],
      avoid: [
        "不要给 Card 再加 border、ring、outline 或阴影。",
        "不要用另一个带边框的圆角容器包裹 Card。",
      ],
    },
    render: () => (
      <Card className="demo-doc-sample-card">
        <strong>运行概览</strong>
        <span>最近 24 小时完成 128 次任务。</span>
      </Card>
    ),
  },
  Dialog: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default"],
    props: [
      {
        name: "open/onOpenChange",
        type: "controlled state",
        defaultValue: "—",
        description: "受控显隐。",
      },
      {
        name: "size",
        type: "SurfaceSize",
        defaultValue: '"md"',
        description: "内容宽度。",
      },
    ],
    usage: { do: ["标题和描述必须存在。"], avoid: ["不要在 Dialog 中堆叠复杂长流程。"] },
    render: ({ size }) => (
      <Dialog>
        <DialogTrigger asChild>
          <Button>打开对话框</Button>
        </DialogTrigger>
        <DialogContent size={size}>
          <DialogHeader>
            <DialogTitle>创建访问策略</DialogTitle>
            <DialogDescription>为当前工作区添加最小权限规则。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">取消</Button>
            </DialogClose>
            <Button variant="primary">创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  },
  AlertDialog: {
    tier: "A",
    sizes: ["sm", "md"],
    states: ["default"],
    props: [
      {
        name: "open/onOpenChange",
        type: "controlled state",
        defaultValue: "—",
        description: "受控显隐。",
      },
      {
        name: "size",
        type: "SurfaceSize",
        defaultValue: '"md"',
        description: "内容宽度。",
      },
    ],
    usage: { do: ["说明不可逆影响。"], avoid: ["不要用于普通信息确认。"] },
    render: ({ size }) => (
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="danger">删除策略</Button>
        </AlertDialogTrigger>
        <AlertDialogContent size={size}>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除？</AlertDialogTitle>
            <AlertDialogDescription>
              该操作会立即撤销所有关联权限。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="ghost">取消</Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button variant="danger">删除</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
  },
  Drawer: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default"],
    props: [
      {
        name: "side",
        type: '"left" | "right"',
        defaultValue: '"right"',
        description: "抽屉方向。",
      },
      {
        name: "size",
        type: "SurfaceSize",
        defaultValue: '"md"',
        description: "抽屉宽度。",
      },
    ],
    usage: { do: ["保留上下文和关闭路径。"], avoid: ["不要在抽屉里嵌套第二个抽屉。"] },
    render: ({ size }) => (
      <Drawer>
        <DrawerTrigger asChild>
          <Button>打开抽屉</Button>
        </DrawerTrigger>
        <DrawerContent size={size}>
          <DrawerHeader>
            <DrawerTitle>运行详情</DrawerTitle>
            <DrawerDescription>检查输入、工具调用和最终输出。</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="secondary">关闭</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    ),
  },
  Popover: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "open/onOpenChange",
        type: "controlled state",
        defaultValue: "—",
        description: "受控显隐。",
      },
    ],
    usage: { do: ["用于轻量补充操作。"], avoid: ["不要承载关键表单。"] },
    render: () => (
      <Popover>
        <PopoverTrigger asChild>
          <Button>筛选选项</Button>
        </PopoverTrigger>
        <PopoverContent>
          <span>选择器、提示或轻量设置放在这里。</span>
        </PopoverContent>
      </Popover>
    ),
  },
  Tooltip: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "content",
        type: "ReactNode",
        defaultValue: "required",
        description: "简短的补充说明。",
      },
    ],
    usage: { do: ["保留可见标签。"], avoid: ["不要把 Tooltip 当作唯一说明。"] },
    render: () => (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost">键盘快捷键</Button>
        </TooltipTrigger>
        <TooltipContent>⌘ K 打开命令面板</TooltipContent>
      </Tooltip>
    ),
  },
  HoverCard: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "openDelay",
        type: "number",
        defaultValue: "—",
        description: "悬停展开延迟。",
      },
    ],
    usage: { do: ["用于上下文预览。"], avoid: ["不要放置唯一的业务操作。"] },
    render: () => (
      <HoverCard>
        <HoverCardTrigger asChild>
          <Button variant="ghost">查看负责人</Button>
        </HoverCardTrigger>
        <HoverCardContent>
          <strong>平台团队</strong>
          <p>负责运行时和策略。</p>
        </HoverCardContent>
      </HoverCard>
    ),
  },
  DropdownMenu: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "open/onOpenChange",
        type: "controlled state",
        defaultValue: "—",
        description: "菜单显隐。",
      },
    ],
    usage: { do: ["按频率排序菜单。"], avoid: ["不要隐藏主要操作。"] },
    render: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">更多操作</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>复制运行 ID</DropdownMenuItem>
          <DropdownMenuItem>重新运行</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <Trash2 size={12} /> 删除
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  Toast: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      { name: "open", type: "boolean", defaultValue: "false", description: "显示状态。" },
    ],
    usage: { do: ["提供短暂、可撤销的反馈。"], avoid: ["不要用 Toast 显示持久错误。"] },
    render: () => <ToastExample />,
  },
  StatusToastStack: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "items",
        type: "StatusToastItem[]",
        defaultValue: "required",
        description: "按最新通知优先排列的状态消息。",
      },
      {
        name: "onDismiss",
        type: "(id: string) => void",
        defaultValue: "—",
        description: "手动关闭或自动消失后的移除回调。",
      },
      {
        name: "defaultDuration",
        type: "number",
        defaultValue: "5000",
        description: "单条通知的默认显示时长。",
      },
      {
        name: "maxVisible",
        type: "number",
        defaultValue: "5",
        description: "最多同时展示的通知数量。",
      },
    ],
    usage: {
      do: ["用于成功、错误、警告和信息状态。", "父层通过 items 管理通知队列。"],
      avoid: ["不要把持久错误只放进临时通知。"],
    },
    render: () => <StatusToastExample />,
  },
  Alert: {
    tier: "A",
    sizes: ["md"],
    states: ["default", "error"],
    props: [
      {
        name: "tone",
        type: "semantic tone",
        defaultValue: '"neutral"',
        description: "语义强度。",
      },
      { name: "title", type: "ReactNode", defaultValue: "—", description: "提示标题。" },
    ],
    usage: { do: ["直接说明影响。"], avoid: ["不要堆叠多个同义警告。"] },
    render: ({ state }) => (
      <Alert
        tone={state === "error" ? "danger" : "info"}
        title={state === "error" ? "同步失败" : "策略已更新"}
      >
        {state === "error" ? "检查网络后重试。" : "新的审批规则已应用到所有运行。"}
      </Alert>
    ),
  },
  Progress: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "loading"],
    props: [
      {
        name: "value",
        type: "number",
        defaultValue: "required",
        description: "当前值。",
      },
      { name: "max", type: "number", defaultValue: "100", description: "最大值。" },
      {
        name: "label",
        type: "string",
        defaultValue: "localized",
        description: "进度名称。",
      },
    ],
    usage: { do: ["在已知总量时使用。"], avoid: ["不要用它表示不确定加载。"] },
    render: ({ state, size }) => (
      <div className={`demo-doc-progress demo-doc-progress--${size}`}>
        <Progress value={state === "loading" ? 36 : 72} label="导入进度" />
      </div>
    ),
  },
  Skeleton: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["loading"],
    props: [
      {
        name: "width/height",
        type: "string | number",
        defaultValue: "—",
        description: "占位尺寸。",
      },
      {
        name: "circle",
        type: "boolean",
        defaultValue: "false",
        description: "圆形占位。",
      },
    ],
    usage: { do: ["贴近最终内容结构。"], avoid: ["不要无限显示骨架屏。"] },
    render: ({ size }) => (
      <div className="demo-doc-skeleton">
        <Skeleton
          circle
          width={size === "lg" ? 44 : 32}
          height={size === "lg" ? 44 : 32}
        />
        <Skeleton width="70%" height={size === "lg" ? 18 : 12} />
        <Skeleton width="100%" height={size === "lg" ? 14 : 10} />
      </div>
    ),
  },
  EmptyState: {
    tier: "A",
    sizes: ["md"],
    states: ["empty"],
    props: [
      {
        name: "title",
        type: "ReactNode",
        defaultValue: "required",
        description: "空状态标题。",
      },
      {
        name: "action",
        type: "ReactNode",
        defaultValue: "—",
        description: "下一步操作。",
      },
    ],
    usage: { do: ["提供下一步。"], avoid: ["不要只显示“无数据”。"] },
    render: () => (
      <EmptyState
        title="还没有运行记录"
        description="创建第一个运行以查看结果。"
        action={<Button size="sm">新建运行</Button>}
      />
    ),
  },
  Tabs: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default"],
    props: [
      {
        name: "defaultValue/value",
        type: "string",
        defaultValue: "—",
        description: "当前标签。",
      },
      {
        name: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: "—",
        description: "方向。",
      },
      {
        name: "size",
        type: "ControlSize",
        defaultValue: "density",
        description: "标签尺寸。",
      },
    ],
    usage: { do: ["标签保持同名级别。"], avoid: ["不要把无关内容放进同一组。"] },
    render: ({ size }) => (
      <Tabs defaultValue="activity">
        <TabsList size={size} aria-label="运行视图">
          <TabsTrigger value="activity">活动</TabsTrigger>
          <TabsTrigger value="settings">设置</TabsTrigger>
          <TabsTrigger value="access">权限</TabsTrigger>
        </TabsList>
        <TabsContent value="activity">12 次同步已完成。</TabsContent>
        <TabsContent value="settings">配置和密度在这里调整。</TabsContent>
        <TabsContent value="access">高风险操作需要审批。</TabsContent>
      </Tabs>
    ),
  },
  Breadcrumb: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "items",
        type: "BreadcrumbItem[]",
        defaultValue: "—",
        description: "页面层级路径。",
      },
    ],
    usage: { do: ["反映真实层级。"], avoid: ["不要显示超过 5 层。"] },
    render: () => (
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
    ),
  },
  PageBreadcrumb: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "items",
        type: "PageBreadcrumbItem[]",
        defaultValue: "required",
        description: "页面层级路径，最后一项自动标记为当前页。",
      },
      {
        name: "back",
        type: "PageBreadcrumbBack",
        defaultValue: "—",
        description: "可选的上一级页面入口。",
      },
    ],
    usage: {
      do: ["放在 PageHeader 的 breadcrumbs 槽位中。"],
      avoid: ["不要重复渲染父级页面按钮和面包屑链接。"],
    },
    render: () => (
      <PageBreadcrumb
        back={{ label: "返回平台", href: "#navigation" }}
        items={[
          { label: "工作区", href: "#overview" },
          { label: "智能体", href: "#navigation" },
          { label: "链路 0184" },
        ]}
      />
    ),
  },
  Pagination: {
    tier: "A",
    sizes: ["md"],
    states: ["default", "disabled"],
    props: [
      { name: "page", type: "number", defaultValue: "1", description: "当前页。" },
      {
        name: "pageCount",
        type: "number",
        defaultValue: "required",
        description: "总页数。",
      },
    ],
    usage: { do: ["显示当前范围。"], avoid: ["不要隐藏总页数。"] },
    render: ({ state }) => (
      <Pagination
        page={4}
        pageCount={12}
        onPageChange={() => undefined}
        disabled={state === "disabled"}
      />
    ),
  },
  PrimaryNavigation: {
    tier: "B",
    sizes: ["md"],
    states: ["default"],
    matrix: false,
    props: [
      {
        name: "items",
        type: "PrimaryNavigationItem[]",
        defaultValue: "required",
        description: "一级栏目的图标、名称与链接或按钮行为。",
      },
      {
        name: "activeId",
        type: "string",
        defaultValue: "—",
        description: "当前一级栏目。",
      },
      {
        name: "header / footer",
        type: "ReactNode",
        defaultValue: "—",
        description: "品牌、账户或固定工具区域。",
      },
      {
        name: "openSecondaryNavigation",
        type: "boolean",
        defaultValue: "true",
        description: "移动端选择栏目时打开二级导航抽屉。",
      },
    ],
    usage: {
      do: ["用于无顶部栏的桌面工作区。", "保持图标含义稳定并提供可访问名称。"],
      avoid: ["不要在一级栏中放入长文字。", "不要复制二级栏目导航逻辑。"],
    },
    render: () => (
      <div className="demo-doc-dual-nav">
        <AppShell
          primarySidebar={
            <PrimaryNavigation
              activeId="workspace"
              items={[
                {
                  id: "workspace",
                  label: "工作区",
                  icon: <Blocks size={18} aria-hidden="true" />,
                },
                {
                  id: "data",
                  label: "数据",
                  icon: <Database size={18} aria-hidden="true" />,
                },
                {
                  id: "settings",
                  label: "设置",
                  icon: <Settings2 size={18} aria-hidden="true" />,
                },
              ]}
            />
          }
          sidebar={
            <Sidebar collapsible={false} header={<strong>智能体</strong>}>
              <NavMenu
                activeId="overview"
                groups={[
                  {
                    id: "workspace",
                    label: "工作区",
                    items: [
                      { id: "overview", label: "概览", href: "#overview" },
                      { id: "runs", label: "运行记录", href: "#runs" },
                      { id: "settings", label: "设置", href: "#settings" },
                    ],
                  },
                ]}
              />
            </Sidebar>
          }
        >
          <div className="demo-doc-dual-nav__content">
            <strong>运行概览</strong>
            <span>一级导航保持窄宽度，二级栏目承载当前工作区信息。</span>
          </div>
        </AppShell>
      </div>
    ),
  },
  NavMenu: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "groups",
        type: "NavMenuGroup[]",
        defaultValue: "required",
        description: "导航分组。",
      },
      { name: "activeId", type: "string", defaultValue: "—", description: "当前项。" },
    ],
    usage: { do: ["分组保持稳定。"], avoid: ["不要把动效放入产品导航。"] },
    render: () => (
      <NavMenu
        activeId="overview"
        groups={[
          {
            id: "docs",
            label: "文档",
            items: [
              { id: "overview", label: "概览", href: "#component/NavMenu" },
              { id: "settings", label: "设置", href: "#component/NavMenu" },
            ],
          },
        ]}
      />
    ),
  },
  Sidebar: {
    tier: "A",
    sizes: ["md"],
    states: ["default"],
    props: [
      {
        name: "collapsed",
        type: "boolean",
        defaultValue: "false",
        description: "折叠状态。",
      },
    ],
    usage: { do: ["保留当前页面上下文。"], avoid: ["不要让移动端抽屉遮住关键反馈。"] },
    render: () => (
      <div className="demo-doc-sidebar-preview">
        <AppShell
          sidebar={
            <Sidebar header={<strong>工作区</strong>}>
              <NavMenu
                activeId="overview"
                groups={[
                  {
                    id: "docs",
                    label: "导航",
                    items: [
                      {
                        id: "overview",
                        label: "概览",
                        href: "#component/Sidebar",
                      },
                    ],
                  },
                ]}
              />
            </Sidebar>
          }
        >
          <div />
        </AppShell>
      </div>
    ),
  },
  DatePicker: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled", "error"],
    props: [
      {
        name: "value/defaultValue",
        type: "Date",
        defaultValue: "—",
        description: "单日期值。",
      },
      {
        name: "disabledDate",
        type: "(date) => boolean",
        defaultValue: "—",
        description: "禁用日期。",
      },
      {
        name: "locale",
        type: "string",
        defaultValue: "context locale",
        description: "日期本地化。",
      },
    ],
    usage: { do: ["显示本地化日期。"], avoid: ["不要在移动端裁切日历。"] },
    render: ({ state, size }) => (
      <DatePicker
        aria-label="发布日期"
        size={size}
        disabled={state === "disabled"}
        aria-invalid={state === "error"}
        defaultValue={new Date(2026, 10, 7)}
      />
    ),
  },
  Upload: {
    tier: "A",
    sizes: ["sm", "md", "lg"],
    states: ["default", "disabled"],
    props: [
      {
        name: "accept",
        type: "string",
        defaultValue: "—",
        description: "接受的文件类型。",
      },
      {
        name: "maxSize",
        type: "number",
        defaultValue: "10 MB",
        description: "单文件大小上限。",
      },
      {
        name: "multiple",
        type: "boolean",
        defaultValue: "true",
        description: "是否多选。",
      },
    ],
    usage: { do: ["在拖拽区说明限制。"], avoid: ["不要静默丢弃文件。"] },
    render: ({ state, size }) => (
      <Upload
        size={size}
        disabled={state === "disabled"}
        label="上传策略文件"
        description="PDF、Markdown 或文本。"
      />
    ),
  },
  MediaGrid: {
    tier: "B",
    sizes: ["md"],
    states: ["default", "empty"],
    matrix: false,
    props: [
      {
        name: "layout",
        type: '"grid" | "masonry"',
        defaultValue: "grid",
        description: "标准网格或按实测高度分配的瀑布流。",
      },
      {
        name: "minColumnWidth / maxColumns",
        type: "number",
        defaultValue: "220 / 4",
        description: "容器测量后允许的列宽和最大列数。",
      },
      {
        name: "items",
        type: "MediaGridItem[]",
        defaultValue: "required",
        description: "图片、标题、说明和交互数据。",
      },
    ],
    usage: {
      do: ["让 ResizeObserver 测量真实卡片高度。", "图片加载失败时保留可读回退。"],
      avoid: ["不要根据预设图片比例猜测瀑布流列高。"],
    },
    render: ({ state }) => (
      <MediaGrid
        columns={2}
        minColumnWidth={180}
        items={
          state === "empty"
            ? []
            : [
                {
                  id: "product",
                  src: docsAsset("media-backdrop-product.webp"),
                  alt: "产品工作区截图",
                  title: "产品工作区",
                  description: "运行概览与导航层级",
                  meta: "1280 × 800",
                },
                {
                  id: "orbit",
                  src: docsAsset("image-orbit.svg"),
                  alt: "轨道视觉素材",
                  title: "轨道视觉",
                  description: "品牌展示素材",
                  meta: "方形",
                },
                {
                  id: "structure",
                  src: docsAsset("image-structure.svg"),
                  alt: "结构视觉素材",
                  title: "结构视觉",
                  description: "系统结构示意",
                  meta: "横向",
                },
              ]
        }
      />
    ),
  },
  DocumentList: {
    tier: "B",
    sizes: ["md"],
    states: ["default", "empty"],
    matrix: false,
    props: [
      {
        name: "layout",
        type: '"list" | "cards"',
        defaultValue: "list",
        description: "分隔列表或响应式文档卡片。",
      },
      {
        name: "items",
        type: "DocumentListItem[]",
        defaultValue: "required",
        description: "文档名称、类型、大小、时间、负责人和状态。",
      },
      {
        name: "onSelect",
        type: "(item) => void",
        defaultValue: "—",
        description: "文档选择回调；也可使用 href。",
      },
    ],
    usage: {
      do: ["元数据保持同一顺序，便于跨行扫描。"],
      avoid: ["不要把文档型内容压成只有文件名的普通列表。"],
    },
    render: ({ state }) => (
      <DocumentList
        items={
          state === "empty"
            ? []
            : [
                {
                  id: "policy",
                  title: "运行策略.md",
                  description: "生产环境执行与重试规则",
                  fileType: "Markdown",
                  size: "18 KB",
                  updatedAt: "今天 10:24",
                  owner: "平台团队",
                  tags: <Badge>策略</Badge>,
                },
                {
                  id: "report",
                  title: "季度运行报告.pdf",
                  description: "智能体与工具调用分析",
                  fileType: "PDF",
                  size: "2.4 MB",
                  updatedAt: "昨天",
                  owner: "运营团队",
                  status: <Badge tone="success">已发布</Badge>,
                },
              ]
        }
      />
    ),
  },
  DataGrid: {
    tier: "A",
    sizes: ["md"],
    states: ["default", "empty"],
    props: [
      {
        name: "data",
        type: "TData[]",
        defaultValue: "required",
        description: "行数据。",
      },
      {
        name: "columns",
        type: "ColumnDef<TData>[]",
        defaultValue: "required",
        description: "列定义。",
      },
      {
        name: "enablePagination",
        type: "boolean",
        defaultValue: "true",
        description: "分页开关。",
      },
      {
        name: "state / initialState",
        type: "Partial<DataGridState>",
        defaultValue: "—",
        description: "统一控制排序、筛选、选择、列和分页状态。",
      },
      {
        name: "onStateChange",
        type: "(state: DataGridState) => void",
        defaultValue: "—",
        description: "表格状态变化回调，用于受控或服务端模式。",
      },
      {
        name: "manualPagination / manualFiltering / manualSorting",
        type: "boolean",
        defaultValue: "false",
        description: "关闭对应客户端模型并交由服务端处理。",
      },
      {
        name: "rowCount",
        type: "number",
        defaultValue: "data.length",
        description: "服务端分页时的总行数。",
      },
      {
        name: "enableKeyboardNavigation",
        type: "boolean",
        defaultValue: "true",
        description: "启用网格 roving focus 与方向键导航。",
      },
      {
        name: "enableGrouping",
        type: "boolean",
        defaultValue: "true",
        description: "允许通过列菜单按列分组并展开分组行。",
      },
      {
        name: "renderMobileCard",
        type: "(row) => ReactNode",
        defaultValue: "—",
        description: "移动端行卡片。",
      },
    ],
    usage: { do: ["定义移动端优先级。"], avoid: ["不要把服务端分页伪装成客户端分页。"] },
    render: ({ state }) => (
      <DataGrid
        data={state === "empty" ? [] : dataRows}
        columns={dataColumns}
        aria-label="运行记录"
        enablePagination={false}
      />
    ),
  },
  Sparkline: {
    tier: "B",
    sizes: ["sm", "md"],
    states: ["default", "loading", "empty"],
    props: [
      ...chartCommonProps,
      {
        name: "values",
        type: "ChartValue[]",
        defaultValue: "required",
        description: "按顺序绘制的单一数值序列。",
      },
      {
        name: "area",
        type: "boolean",
        defaultValue: "false",
        description: "是否填充趋势路径。",
      },
      {
        name: "showLast",
        type: "boolean",
        defaultValue: "false",
        description: "是否标记最后一个有效值。",
      },
    ],
    usage: {
      do: ["用于指标卡中的短期方向提示。"],
      avoid: ["不要用它替代需要精确读数的主图表。"],
    },
    render: ({ size, state }) => (
      <Sparkline
        aria-label="请求趋势"
        height={size === "sm" ? 28 : 40}
        values={state === "empty" ? [] : [18, 24, 21, 36, 32, 49, 46, 58]}
        loading={state === "loading"}
        area
        showLast
      />
    ),
  },
  LineChart: {
    tier: "B",
    sizes: ["md"],
    states: ["default", "loading", "empty"],
    props: [
      ...chartCommonProps,
      {
        name: "series",
        type: "ChartSeries[]",
        defaultValue: "required",
        description: "一个或多个趋势系列。",
      },
      {
        name: "xScale",
        type: '"time" | "category"',
        defaultValue: '"time"',
        description: "时间序列或分类序列。",
      },
      {
        name: "area",
        type: "boolean",
        defaultValue: "false",
        description: "显示折线下方的面积填充。",
      },
      {
        name: "formatX",
        type: "(value, point?) => string",
        defaultValue: "Intl.DateTimeFormat",
        description: "X 轴和 Tooltip 标签格式化。",
      },
    ],
    usage: {
      do: ["用于趋势、波动和多系列比较。"],
      avoid: ["不要用于离散排行或精确值比较。"],
    },
    render: ({ state }) => (
      <LineChart
        aria-label="请求与错误趋势"
        height={260}
        series={state === "empty" ? [] : chartTrendSeries}
        loading={state === "loading"}
      />
    ),
  },
  BarChart: {
    tier: "B",
    sizes: ["md"],
    states: ["default", "loading", "empty"],
    props: [
      ...chartCommonProps,
      {
        name: "series",
        type: "ChartSeries[]",
        defaultValue: "required",
        description: "一个或多个分类系列。",
      },
      {
        name: "orientation",
        type: '"vertical" | "horizontal"',
        defaultValue: '"vertical"',
        description: "柱体方向。",
      },
      {
        name: "grouping",
        type: '"grouped" | "stacked"',
        defaultValue: '"grouped"',
        description: "多系列分组或堆叠。",
      },
      {
        name: "formatX",
        type: "(value, point?) => string",
        defaultValue: "String",
        description: "分类标签格式化。",
      },
    ],
    usage: {
      do: ["用于排行、分类比较和多系列堆叠。"],
      avoid: ["不要把连续时间轴伪装成分类柱。"],
    },
    render: ({ state }) => (
      <BarChart
        aria-label="渠道使用量"
        height={260}
        series={state === "empty" ? [] : chartComparisonSeries}
        loading={state === "loading"}
      />
    ),
  },
  DonutChart: {
    tier: "B",
    sizes: ["md"],
    states: ["default", "loading", "empty"],
    props: [
      ...chartCommonProps,
      {
        name: "data",
        type: "ChartSlice[]",
        defaultValue: "required",
        description: "类别与数值列表。",
      },
      {
        name: "maxSlices",
        type: "number",
        defaultValue: "6",
        description: "超出后自动聚合为其他。",
      },
      {
        name: "centerLabel / centerValue",
        type: "ReactNode",
        defaultValue: "—",
        description: "环心默认标签与值。",
      },
      {
        name: "overflowLabel",
        type: "ReactNode",
        defaultValue: "本地化“其他”",
        description: "溢出分类名称。",
      },
    ],
    usage: {
      do: ["只用于少量类别的整体构成。"],
      avoid: ["类别超过六项时改用横向柱状图。"],
    },
    render: ({ state }) => (
      <DonutChart
        aria-label="套餐构成"
        height={240}
        centerLabel="套餐用户"
        data={
          state === "empty"
            ? []
            : [
                { label: "Free", value: 38 },
                { label: "Team", value: 31 },
                { label: "Pro", value: 18 },
                { label: "Business", value: 9 },
                { label: "Enterprise", value: 4 },
              ]
        }
        loading={state === "loading"}
      />
    ),
  },
  RadialGauge: {
    tier: "B",
    sizes: ["md"],
    states: ["default", "loading", "empty"],
    props: [
      ...chartCommonProps,
      {
        name: "value",
        type: "number",
        defaultValue: "required",
        description: "当前范围值。",
      },
      {
        name: "min / max",
        type: "number",
        defaultValue: "0 / 100",
        description: "有效范围。",
      },
      {
        name: "label",
        type: "ReactNode",
        defaultValue: "—",
        description: "仪表下方说明。",
      },
      {
        name: "semanticTone",
        type: '"success" | "warning" | "danger"',
        defaultValue: "品牌色",
        description: "语义状态色。",
      },
    ],
    usage: {
      do: ["用于配额、SLA 和完成度。"],
      avoid: ["不要在同一个仪表中混合多个指标。"],
    },
    render: ({ state }) => (
      <RadialGauge
        aria-label="本月配额使用"
        height={220}
        value={state === "empty" ? Number.NaN : 68}
        label="本月配额"
        loading={state === "loading"}
      />
    ),
  },
  ...aiComponentDocRegistry,
};

export const tierAComponentNames = new Set(
  Object.entries(componentDocRegistry)
    .filter(([, spec]) => spec.tier === "A")
    .map(([name]) => name),
);

const generatedUsage: Record<ComponentCategory, ComponentDocSpec["usage"]> = {
  foundation: {
    do: ["在应用根部提供主题、语言或布局边界。"],
    avoid: ["不要在产品代码中复制底层样式重置。"],
  },
  actions: {
    do: ["优先使用语义明确的公开操作组件。"],
    avoid: ["不要用裸 div 模拟按钮或状态。"],
  },
  forms: {
    do: ["通过 Field 组合标签、说明和错误。"],
    avoid: ["不要把占位符当作字段标签。"],
  },
  navigation: {
    do: ["保持当前项、层级与路由状态一致。"],
    avoid: ["不要隐藏关键导航或键盘路径。"],
  },
  "layers-feedback": {
    do: ["保留焦点管理、Esc 和结果播报。"],
    avoid: ["不要用绝对定位 div 替代已提供的浮层。"],
  },
  data: {
    do: ["明确搜索、筛选、选择和移动端回退。"],
    avoid: ["不要只手写客户端状态而忽略大数据路径。"],
  },
  charts: {
    do: ["用图表表达趋势、比较和构成；精确值继续由 DataGrid 提供。"],
    avoid: ["不要使用渐变、发光、3D 或无语义装饰色。"],
  },
  ai: {
    do: ["保留流式状态、工具执行和来源关系。"],
    avoid: ["不要用普通聊天气泡替代结构化 Agent 组件。"],
  },
  effects: {
    do: ["提供 Reduced Motion、forced-colors 和失败回退。"],
    avoid: ["不要让装饰效果阻挡主要操作。"],
  },
  patterns: {
    do: ["从真实页面流程组合外壳与内容。"],
    avoid: ["不要复制导航和浮层内部实现。"],
  },
  utilities: {
    do: ["直接使用公开 Hook、Portal 或样式工具。"],
    avoid: ["不要复制内部实现或依赖未公开模块。"],
  },
};

function generatedDocSpec(entry: ComponentCatalogEntry): ComponentDocSpec {
  return {
    tier: entry.maturity === "stable" ? "B" : "C",
    generated: true,
    sizes: ["md"],
    states: ["default"],
    matrix: false,
    render: () => (
      <Card className="demo-doc-sample-card" data-generated-doc={entry.name}>
        <strong>{entry.name}</strong>
        <span>{entry.controlled}</span>
      </Card>
    ),
    props: [
      {
        name: "controlled",
        type: "catalog contract",
        defaultValue: "—",
        description: entry.controlled,
      },
      {
        name: "keyboard",
        type: "interaction contract",
        defaultValue: "—",
        description: entry.keyboard,
      },
      {
        name: "accessibility",
        type: "a11y contract",
        defaultValue: "—",
        description: entry.accessibility,
      },
      {
        name: "compatibility",
        type: "environment contract",
        defaultValue: "—",
        description: entry.compatibility,
      },
    ],
    usage: generatedUsage[entry.category],
  };
}

export function getComponentDocSpec(name: string) {
  return (
    componentDocRegistry[name] ??
    (() => {
      const entry = componentCatalog.find((item) => item.name === name);
      return entry ? generatedDocSpec(entry) : undefined;
    })()
  );
}
