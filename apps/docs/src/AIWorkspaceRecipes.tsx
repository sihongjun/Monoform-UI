import {
  AICreationInput,
  AgentInput,
  AttachmentList,
  Avatar,
  Badge,
  Button,
  ChatMessage,
  ChatThread,
  Citation,
  ContextMeter,
  DataGrid,
  DescriptionItem,
  DescriptionList,
  EvaluationSummary,
  Icon,
  List as DataList,
  MediaGrid,
  MessageActions,
  ModelSelector,
  PlanReview,
  Progress,
  ReasoningPanel,
  RunOverview,
  SearchInput,
  StatusDot,
  SuggestionList,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Timeline,
  ToolCall,
  ToolResult,
  TraceViewer,
  type HarnessTraceSpan,
} from "@monoform-ui/react";
import {
  Activity,
  CheckCircle2,
  Clock3,
  FileText,
  GitBranch,
  History,
  Image,
  MessageSquare,
  Pause,
  Plus,
  Rocket,
  Settings2,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { PageRecipeFrame } from "./PageRecipeFrame";
import { docsAsset } from "./docs-asset";

const modelOptions = [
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
];

const agentParameters = [
  {
    name: "mode",
    label: "运行模式",
    defaultValue: "agent",
    options: [
      { value: "agent", label: "智能体" },
      { value: "research", label: "深度研究" },
    ],
  },
  {
    name: "reasoning",
    label: "推理强度",
    defaultValue: "balanced",
    options: [
      { value: "balanced", label: "平衡" },
      { value: "high", label: "深入" },
    ],
  },
];

const creationReferences = [
  {
    id: "silver",
    label: "银色探索者",
    description: "已保存的智能体主体",
  },
];

const harnessSpans: HarnessTraceSpan[] = [
  {
    id: "agent",
    name: "回归评测 241",
    title: "执行检索稳定性评测",
    type: "agent",
    status: "warning",
    offsetMs: 0,
    durationMs: 2480,
    input: "验证检索工具在超时和重试场景下的恢复能力。",
    output: "24 个用例中 20 个通过。",
    children: [
      {
        id: "model",
        name: "gpt-5",
        title: "生成评测计划",
        type: "model",
        status: "success",
        offsetMs: 120,
        durationMs: 780,
        output: "先检索失败运行，再验证超时和重试策略。",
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
            id: "retry",
            title: "自动重试",
            description: "第一次重试后仍未恢复。",
            timestamp: "+620ms",
            status: "error",
          },
        ],
      },
    ],
  },
];

const harnessCaseRows = [
  { id: "case-041", name: "工具超时恢复", status: "失败" },
  { id: "case-040", name: "知识库检索", status: "通过" },
  { id: "case-039", name: "审批后重试", status: "通过" },
];

const harnessCaseColumns = [
  { accessorKey: "id", header: "Case" },
  { accessorKey: "name", header: "场景" },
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

function ChatWorkspaceRecipe() {
  return (
    <PageRecipeFrame
      eyebrow="AI CHAT WORKSPACE"
      title="研究协作空间"
      description="历史、对话、上下文与下一步操作保持在同一个工作平面。"
      status={<Badge tone="success">在线</Badge>}
      actions={
        <Button size="sm" leadingIcon={<Icon icon={Plus} size="sm" />}>
          新建会话
        </Button>
      }
    >
      <div className="demo-recipe-chat">
        {/* component-exception: recipe history is an internal panel inside the docs preview. */}
        <aside className="demo-recipe-chat__history" aria-label="会话历史">
          <SearchInput aria-label="搜索会话" placeholder="搜索会话" />
          <DataList
            items={[
              {
                id: "current",
                title: "失败运行诊断",
                description: "工具超时与重试策略",
                leading: <StatusDot tone="online" />,
                meta: "刚刚",
              },
              {
                id: "roadmap",
                title: "Q4 产品路线",
                description: "能力和风险排序",
                leading: <History size={14} aria-hidden="true" />,
                meta: "昨天",
              },
              {
                id: "research",
                title: "研究资料综述",
                description: "12 个内部来源",
                leading: <History size={14} aria-hidden="true" />,
                meta: "周一",
              },
            ]}
          />
        </aside>

        <section className="demo-recipe-chat__main" aria-label="智能体会话">
          <ChatThread className="demo-recipe-chat__thread" aria-label="AI 对话记录">
            <ChatMessage role="user" name="你" timestamp="10:42">
              分析最近 24 小时的失败运行，按影响范围给出修复顺序。
            </ChatMessage>
            <ChatMessage
              role="assistant"
              name="Monoform Agent"
              timestamp="10:43"
              status="complete"
              actions={
                <MessageActions
                  content="5 次失败来自知识库检索超时。"
                  onRetry={() => undefined}
                  onFeedback={() => undefined}
                />
              }
            >
              <ReasoningPanel
                title="聚合失败事件并检查工具耗时"
                status="complete"
                duration="3.8 秒"
              >
                对比 24
                小时内的错误码、重试次数和受影响任务，优先处理阻塞面最大的检索步骤。
              </ReasoningPanel>
              <ToolCall
                name="search_runs"
                title="检索失败链路"
                status="complete"
                description="按工作区、状态和错误码聚合运行记录。"
              >
                <ToolResult
                  title="找到 7 条失败记录"
                  output="5 × tool_timeout · 1 × auth_expired · 1 × invalid_schema"
                />
              </ToolCall>
              <p>
                建议先调整检索工具超时与重试，再刷新凭证。两项修复预计覆盖 86%
                的失败运行。
              </p>
              <div className="demo-recipe-chat__citations">
                <Citation
                  index={1}
                  title="运行失败诊断手册"
                  source="内部知识库"
                  locator="第 3 节"
                  href="#ai-recipes"
                />
                <Citation
                  index={2}
                  title="工具重试策略"
                  source="平台规范"
                  onClick={() => undefined}
                />
              </div>
            </ChatMessage>
          </ChatThread>
          <AgentInput
            models={[
              { value: "gpt-5", label: "GPT-5" },
              { value: "local", label: "本地模型" },
            ]}
            parameters={agentParameters}
            placeholder="继续追问，或让智能体执行下一步…"
            onSubmit={() => undefined}
          />
        </section>

        {/* component-exception: recipe context is an internal panel inside the docs preview. */}
        <aside className="demo-recipe-chat__context" aria-label="上下文与建议">
          <div>
            <Text as="strong" size="sm">
              当前模型
            </Text>
            <ModelSelector options={modelOptions} />
          </div>
          <ContextMeter used={72000} limit={128000} reserved={8000} />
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
                status: "ready",
              },
            ]}
          />
          <SuggestionList
            suggestions={[
              {
                id: "impact",
                label: "按影响范围排序",
                description: "按用户和任务数量重排",
                onSelect: () => undefined,
              },
              {
                id: "plan",
                label: "生成修复计划",
                description: "输出负责人和验证步骤",
                onSelect: () => undefined,
              },
            ]}
          />
        </aside>
      </div>
    </PageRecipeFrame>
  );
}

function TaskConsoleRecipe() {
  return (
    <PageRecipeFrame
      eyebrow="AGENT TASK CONSOLE"
      title="修复任务运行中"
      description="计划、工具执行、审批与进度保持同步，异常不会藏在日志里。"
      status={
        <Badge tone="info" dot>
          运行中
        </Badge>
      }
      actions={
        <>
          <Button
            size="sm"
            variant="secondary"
            leadingIcon={<Icon icon={Pause} size="sm" />}
          >
            暂停
          </Button>
          <Button size="sm" leadingIcon={<Icon icon={Settings2} size="sm" />}>
            运行设置
          </Button>
        </>
      }
    >
      <div className="demo-recipe-task">
        <section className="demo-recipe-task__main" aria-label="任务执行详情">
          <PlanReview
            title="修复计划"
            description="智能体将依次调整检索工具并验证影响范围。"
            steps={[
              { id: "scan", label: "扫描失败任务", description: "覆盖最近 24 小时" },
              { id: "patch", label: "调整超时与重试", description: "先灰度到 20%" },
              { id: "verify", label: "执行回归验证", description: "比较修复前后失败率" },
            ]}
            onApprove={() => undefined}
            onRequestChanges={() => undefined}
          />
          <ToolCall
            name="patch_runtime_policy"
            title="更新检索工具策略"
            status="running"
            description="写入新的超时和指数退避配置。"
            parameters={{
              超时: "12 秒",
              重试: "3 次",
              灰度范围: "Northstar / 20%",
            }}
          >
            <ToolResult status="running" title="正在应用配置" />
          </ToolCall>
          <Timeline
            aria-label="任务活动"
            items={[
              {
                id: "scan",
                title: "完成失败任务扫描",
                description: "识别 5 个高频超时工作区。",
                timestamp: "10:44",
                status: "success",
                icon: <Icon icon={CheckCircle2} size="xs" />,
              },
              {
                id: "approve",
                title: "计划已获批准",
                description: "允许在 20% 流量内应用修复。",
                timestamp: "10:45",
                status: "success",
                icon: <Icon icon={CheckCircle2} size="xs" />,
              },
              {
                id: "patch",
                title: "正在更新工具策略",
                description: "配置写入后自动进入回归验证。",
                timestamp: "现在",
                status: "warning",
                icon: <Icon icon={Clock3} size="xs" />,
              },
            ]}
          />
        </section>

        {/* component-exception: recipe status is an internal panel inside the docs preview. */}
        <aside className="demo-recipe-task__side" aria-label="任务状态">
          <div className="demo-recipe-task__metric">
            <span>任务进度</span>
            <strong>68%</strong>
            <Progress value={68} label="任务进度" />
          </div>
          <DescriptionList>
            <DescriptionItem label="运行 ID">run_9f4a2</DescriptionItem>
            <DescriptionItem label="工作区">Northstar</DescriptionItem>
            <DescriptionItem label="开始时间">今天 10:41</DescriptionItem>
            <DescriptionItem label="模型">GPT-5 · 平衡</DescriptionItem>
          </DescriptionList>
          <div className="demo-recipe-task__team">
            <Text as="strong" size="sm">
              执行成员
            </Text>
            <DataList
              items={[
                {
                  id: "planner",
                  title: "规划智能体",
                  description: "计划与依赖检查",
                  leading: <Avatar size="sm" fallback="P" />,
                  trailing: <Badge tone="success">完成</Badge>,
                },
                {
                  id: "operator",
                  title: "执行智能体",
                  description: "策略写入与验证",
                  leading: <Avatar size="sm" fallback="E" />,
                  trailing: <Badge tone="info">运行中</Badge>,
                },
              ]}
            />
          </div>
        </aside>
      </div>
    </PageRecipeFrame>
  );
}

function CreationStudioRecipe() {
  return (
    <PageRecipeFrame
      eyebrow="AI CREATION STUDIO"
      title="视觉资产工作室"
      description="提示词、引用主体、输出设置和最近结果组成连续的创作流程。"
      status={
        <Badge tone="info" dot>
          已同步
        </Badge>
      }
      actions={
        <Button size="sm" leadingIcon={<Icon icon={Image} size="sm" />}>
          打开素材库
        </Button>
      }
    >
      <div className="demo-recipe-creation">
        <section className="demo-recipe-creation__composer" aria-label="创作输入">
          <div className="demo-recipe-creation__intro">
            <span>
              <Icon icon={WandSparkles} size="sm" />
            </span>
            <div>
              <strong>创建下一组产品视觉</strong>
              <p>沿用当前品牌主体、画面比例和生成质量。</p>
            </div>
          </div>
          <AICreationInput
            references={creationReferences}
            cost={{ remaining: 8, total: 9 }}
            defaultValue={{
              prompt: "银色智能体在极简空间中的产品海报，克制的钨丝光与清晰边缘。",
              ratio: "16:9",
              resolution: "2K",
              count: 2,
            }}
            onCreateReference={() => undefined}
            onSubmit={async () => {
              await new Promise((resolve) => setTimeout(resolve, 500));
            }}
          />
          <div className="demo-recipe-creation__notes">
            <span>
              <Icon icon={Sparkles} size="sm" /> 描述主体、构图、光线和材质
            </span>
            <span>
              <Icon icon={FileText} size="sm" /> 引用已保存的品牌主体
            </span>
          </div>
        </section>
        <section className="demo-recipe-creation__results" aria-label="最近生成结果">
          <header>
            <div>
              <strong>最近结果</strong>
              <p>同一会话中的 4 个候选版本</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              leadingIcon={<Icon icon={Rocket} size="sm" />}
            >
              发布选中版本
            </Button>
          </header>
          <MediaGrid
            layout="grid"
            columns={2}
            minColumnWidth={180}
            items={[
              {
                id: "orbit",
                src: docsAsset("image-orbit.svg"),
                alt: "银色智能体环绕结构概念图",
                title: "研究结构 / 01",
                meta: "16:9 · 2K",
                badge: <Badge tone="success">已选中</Badge>,
              },
              {
                id: "structure",
                src: docsAsset("image-structure.svg"),
                alt: "银色智能体分层结构概念图",
                title: "研究结构 / 02",
                meta: "16:9 · 2K",
              },
            ]}
          />
        </section>
      </div>
    </PageRecipeFrame>
  );
}

function HarnessRecipe() {
  return (
    <PageRecipeFrame
      eyebrow="AGENT EVALUATION HARNESS"
      title="检索策略回归评测"
      description="运行状态、跨度 Trace、Case 结果和轻量评分保持在同一条诊断链路。"
      status={
        <Badge tone="warning" dot>
          需要复核
        </Badge>
      }
      actions={
        <Button size="sm" leadingIcon={<Icon icon={Activity} size="sm" />}>
          重新运行
        </Button>
      }
    >
      <div className="demo-recipe-harness">
        <RunOverview
          title="检索策略回归评测"
          status="needs-review"
          runId="run-241"
          model="GPT-5"
          startedAt="10:42"
          duration="2.5s"
          completedCases={24}
          totalCases={24}
          metrics={[
            { id: "pass", label: "通过率", value: "83%" },
            { id: "latency", label: "P95 延迟", value: "4.2s" },
            { id: "failure", label: "工具失败", value: "4" },
          ]}
          actions={
            <Button size="sm" variant="secondary">
              查看设置
            </Button>
          }
        />

        <Tabs defaultValue="trace" className="demo-recipe-harness__tabs">
          <TabsList aria-label="Harness 结果视图">
            <TabsTrigger value="trace">
              <GitBranch size={13} aria-hidden="true" />
              Trace
            </TabsTrigger>
            <TabsTrigger value="cases">
              <FileText size={13} aria-hidden="true" />
              Cases
            </TabsTrigger>
          </TabsList>
          <TabsContent value="trace">
            <div className="demo-recipe-harness__trace">
              <TraceViewer
                aria-label="评测执行 Trace"
                spans={harnessSpans}
                defaultSelectedId="search"
              />
              <EvaluationSummary
                status="warning"
                title="检索稳定性"
                description="4 个用例触发工具超时。"
                primaryScore={{ value: 83 }}
                metrics={[
                  { id: "passed", label: "通过", value: 20 },
                  { id: "failed", label: "失败", value: 4 },
                ]}
                reason="检索工具在 620ms 附近超时，重试后仍未恢复。"
              />
            </div>
          </TabsContent>
          <TabsContent value="cases">
            <div className="demo-recipe-harness__cases">
              <DataGrid
                data={harnessCaseRows}
                columns={harnessCaseColumns}
                aria-label="评测 Case"
                enablePagination={false}
                enableRowSelection
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PageRecipeFrame>
  );
}

export function AIWorkspaceRecipes() {
  return (
    <>
      {/* component-exception: recipe previews are embedded inside the docs main landmark. */}
      <Tabs defaultValue="chat" className="demo-ai-recipes">
        <div className="demo-ai-recipes__toolbar">
          <TabsList aria-label="AI 页面配方">
            <TabsTrigger value="chat">
              <MessageSquare size={13} aria-hidden="true" />
              对话工作区
            </TabsTrigger>
            <TabsTrigger value="task">
              <Activity size={13} aria-hidden="true" />
              任务控制台
            </TabsTrigger>
            <TabsTrigger value="creation">
              <WandSparkles size={13} aria-hidden="true" />
              创作工作室
            </TabsTrigger>
            <TabsTrigger value="harness">
              <GitBranch size={13} aria-hidden="true" />
              评测 Harness
            </TabsTrigger>
          </TabsList>
          <span>页面级组合 · 直接参考，不新增运行时组件</span>
        </div>
        <TabsContent value="chat">
          <ChatWorkspaceRecipe />
        </TabsContent>
        <TabsContent value="task">
          <TaskConsoleRecipe />
        </TabsContent>
        <TabsContent value="creation">
          <CreationStudioRecipe />
        </TabsContent>
        <TabsContent value="harness">
          <HarnessRecipe />
        </TabsContent>
      </Tabs>
    </>
  );
}
