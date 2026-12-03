import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CheckList,
  DataGrid,
  DescriptionItem,
  DescriptionList,
  EmptyState,
  Field,
  Icon,
  Input,
  List as DataList,
  Progress,
  Select,
  StatusDot,
  Switch,
  Table,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tag,
  Textarea,
  Timeline,
  type DataGridColumn,
} from "@monoform-ui/react";
import {
  Activity,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Database,
  FolderPlus,
  Gauge,
  KeyRound,
  LayoutDashboard,
  ListFilter,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { PageRecipeFrame } from "./PageRecipeFrame";

type RunStatus = "healthy" | "warning" | "failed";

const dashboardRuns = [
  {
    id: "run-1042",
    task: "刷新搜索索引",
    owner: "平台团队",
    status: "healthy" as RunStatus,
    duration: "42 秒",
    updated: "刚刚",
  },
  {
    id: "run-1041",
    task: "同步计费事件",
    owner: "增长团队",
    status: "warning" as RunStatus,
    duration: "1.8 分钟",
    updated: "3 分钟前",
  },
  {
    id: "run-1040",
    task: "导出审计日志",
    owner: "安全团队",
    status: "healthy" as RunStatus,
    duration: "18 秒",
    updated: "12 分钟前",
  },
];

function runStatusBadge(status: RunStatus) {
  if (status === "healthy") return <Badge tone="success">正常</Badge>;
  if (status === "warning") return <Badge tone="warning">需关注</Badge>;
  return <Badge tone="danger">失败</Badge>;
}

function DashboardRecipe() {
  return (
    <PageRecipeFrame
      eyebrow="SAAS DASHBOARD"
      title="工作区运行概览"
      description="关键指标、运行趋势、团队状态和待处理事件在同一层级中完成扫描。"
      status={<Badge tone="success">系统正常</Badge>}
      actions={
        <>
          <Button
            size="sm"
            variant="secondary"
            leadingIcon={<Icon icon={ListFilter} size="sm" />}
          >
            筛选
          </Button>
          <Button size="sm" leadingIcon={<Icon icon={Plus} size="sm" />}>
            新建运行
          </Button>
        </>
      }
    >
      <div className="demo-saas-dashboard">
        <section className="demo-saas-dashboard__main" aria-label="工作区概览">
          <header className="demo-saas-page-title">
            <div>
              <span>Northstar / Workspace</span>
              <strong>运行概览</strong>
              <p>过去 24 小时的自动化任务、使用量和团队活动。</p>
            </div>
            <Badge tone="info">Pro</Badge>
          </header>

          <div className="demo-saas-metrics">
            <Card className="demo-saas-metric">
              <CardContent>
                <span>
                  <Icon icon={Activity} size="sm" /> 活跃运行
                </span>
                <strong>128</strong>
                <small>较昨日 +12.4%</small>
              </CardContent>
            </Card>
            <Card className="demo-saas-metric">
              <CardContent>
                <span>
                  <Icon icon={CheckCircle2} size="sm" /> 成功率
                </span>
                <strong>99.2%</strong>
                <small>过去 7 天最稳定</small>
              </CardContent>
            </Card>
            <Card className="demo-saas-metric">
              <CardContent>
                <span>
                  <Icon icon={Gauge} size="sm" /> 中位耗时
                </span>
                <strong>860ms</strong>
                <small>较上周 -8.1%</small>
              </CardContent>
            </Card>
            <Card className="demo-saas-metric">
              <CardContent>
                <span>
                  <Icon icon={CircleDollarSign} size="sm" /> 本月用量
                </span>
                <strong>68%</strong>
                <small>剩余 12,800 次</small>
              </CardContent>
            </Card>
          </div>

          <section className="demo-saas-panel" aria-labelledby="saas-recent-runs">
            <header>
              <div>
                <strong id="saas-recent-runs">最近运行</strong>
                <p>高优先级任务和需要关注的异常。</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                trailingIcon={<Icon icon={ArrowRight} size="sm" />}
              >
                查看全部
              </Button>
            </header>
            <Table
              data={dashboardRuns}
              getRowKey={(row) => row.id}
              columns={[
                {
                  id: "task",
                  header: "任务",
                  cell: (row) => (
                    <span className="demo-saas-table-title">
                      <StatusDot tone={row.status === "healthy" ? "online" : "busy"} />
                      <strong>{row.task}</strong>
                    </span>
                  ),
                },
                { id: "owner", header: "负责人", cell: (row) => row.owner },
                {
                  id: "status",
                  header: "状态",
                  cell: (row) => runStatusBadge(row.status),
                },
                { id: "duration", header: "耗时", cell: (row) => row.duration },
                { id: "updated", header: "更新时间", cell: (row) => row.updated },
              ]}
              caption="最近运行"
            />
          </section>
        </section>

        {/* component-exception: dashboard activity is an internal panel inside the docs preview. */}
        <aside className="demo-saas-dashboard__side" aria-label="工作区状态">
          <section>
            <div className="demo-saas-side-title">
              <strong>团队状态</strong>
              <Badge tone="success">18 在线</Badge>
            </div>
            <DataList
              items={[
                {
                  id: "platform",
                  title: "平台团队",
                  description: "6 个活跃智能体",
                  leading: <Avatar size="sm" fallback="P" status="online" />,
                  meta: "正常",
                },
                {
                  id: "security",
                  title: "安全团队",
                  description: "3 个活跃智能体",
                  leading: <Avatar size="sm" fallback="S" status="online" />,
                  meta: "正常",
                },
                {
                  id: "growth",
                  title: "增长团队",
                  description: "1 个任务需关注",
                  leading: <Avatar size="sm" fallback="G" status="busy" />,
                  meta: "关注",
                },
              ]}
            />
          </section>
          <section>
            <div className="demo-saas-side-title">
              <strong>活动时间线</strong>
            </div>
            <Timeline
              aria-label="工作区活动"
              items={[
                {
                  id: "deploy",
                  title: "计费策略已发布",
                  description: "生产环境 / v2.8.0",
                  timestamp: "10:42",
                  status: "success",
                  icon: <Icon icon={CheckCircle2} size="xs" />,
                },
                {
                  id: "invite",
                  title: "邀请 3 位团队成员",
                  description: "等待管理员批准",
                  timestamp: "09:18",
                  icon: <Icon icon={Users} size="xs" />,
                },
              ]}
            />
          </section>
        </aside>
      </div>
    </PageRecipeFrame>
  );
}

const settingsSchema = z.object({
  name: z.string().min(2, "请输入至少 2 个字符").max(48, "名称不能超过 48 个字符"),
  slug: z
    .string()
    .min(2, "请输入工作区标识")
    .regex(/^[a-z0-9-]+$/, "仅支持小写字母、数字和连字符"),
  description: z.string().max(160, "描述不能超过 160 个字符"),
  plan: z.enum(["starter", "team", "enterprise"]),
  alerts: z.boolean(),
});

type SettingsValues = z.infer<typeof settingsSchema>;

function SettingsRecipe() {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: "Northstar 运营中心",
      slug: "northstar-ops",
      description: "平台团队用于运行、审计和自动化任务的共享工作区。",
      plan: "team",
      alerts: true,
    },
  });

  const submit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 450));
  };

  return (
    <PageRecipeFrame
      eyebrow="SAAS SETTINGS"
      title="工作区设置"
      description="使用 Monoform Field 承载 React Hook Form 与 Zod，不新增表单引擎。"
      status={
        isSubmitSuccessful ? (
          <Badge tone="success">已保存</Badge>
        ) : (
          <Badge tone="neutral">未保存</Badge>
        )
      }
      actions={
        <Button
          size="sm"
          variant="secondary"
          leadingIcon={<Icon icon={KeyRound} size="sm" />}
        >
          权限设置
        </Button>
      }
    >
      <form className="demo-saas-settings" noValidate onSubmit={handleSubmit(submit)}>
        <section className="demo-saas-settings__main">
          <header className="demo-saas-page-title">
            <div>
              <span>Workspace / Settings</span>
              <strong>基础设置</strong>
              <p>配置名称、标识、套餐和通知偏好。</p>
            </div>
          </header>

          <div className="demo-saas-settings__grid">
            <section>
              <div className="demo-saas-side-title">
                <strong>工作区信息</strong>
                <Badge tone="info">公开 URL</Badge>
              </div>
              <Field
                label="工作区名称"
                error={errors.name?.message}
                hint="显示在导航、邀请邮件和账单中。"
                required
              >
                <Input {...register("name")} />
              </Field>
              <Field
                label="工作区标识"
                error={errors.slug?.message}
                hint="用于登录 URL 和 API 命名空间。"
                required
              >
                <Input {...register("slug")} />
              </Field>
              <Field
                label="描述"
                error={errors.description?.message}
                hint={`${watch("description").length}/160 个字符`}
              >
                <Textarea rows={4} {...register("description")} />
              </Field>
            </section>

            <section>
              <div className="demo-saas-side-title">
                <strong>套餐与通知</strong>
                <Badge tone="neutral">Team</Badge>
              </div>
              <Field label="当前套餐" error={errors.plan?.message}>
                <Select
                  id="demo-saas-plan"
                  value={watch("plan")}
                  onValueChange={(value) =>
                    setValue("plan", value as SettingsValues["plan"], {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  options={[
                    { value: "starter", label: "Starter" },
                    { value: "team", label: "Team" },
                    { value: "enterprise", label: "Enterprise" },
                  ]}
                />
              </Field>
              <Field label="运行告警" hint="失败率超过 5% 或连续失败三次时通知管理员。">
                <Switch
                  checked={watch("alerts")}
                  onCheckedChange={(checked) =>
                    setValue("alerts", checked, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                />
              </Field>
              <div className="demo-saas-settings__security">
                <Icon icon={ShieldCheck} size="md" />
                <div>
                  <strong>数据驻留已启用</strong>
                  <p>当前工作区数据保存在亚太区域，企业套餐可配置专属区域。</p>
                </div>
              </div>
            </section>
          </div>
        </section>

        <footer className="demo-saas-settings__footer">
          <div>
            <strong>保存更改</strong>
            <p>Zod 会在提交前校验字段，错误通过 Field 关联到对应控件。</p>
          </div>
          <div>
            <Button size="sm" variant="secondary" type="button">
              取消
            </Button>
            <Button size="sm" type="submit" loading={isSubmitting}>
              保存设置
            </Button>
          </div>
        </footer>
      </form>
    </PageRecipeFrame>
  );
}

type MemberRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
  status: "active" | "invited" | "paused";
  lastActive: string;
};

const members: MemberRow[] = [
  {
    id: "maya",
    name: "Maya Chen",
    email: "maya@northstar.dev",
    role: "管理员",
    team: "平台",
    status: "active",
    lastActive: "刚刚",
  },
  {
    id: "leo",
    name: "Leo Park",
    email: "leo@northstar.dev",
    role: "编辑者",
    team: "增长",
    status: "active",
    lastActive: "12 分钟前",
  },
  {
    id: "nina",
    name: "Nina Rao",
    email: "nina@northstar.dev",
    role: "查看者",
    team: "安全",
    status: "invited",
    lastActive: "等待接受",
  },
  {
    id: "omar",
    name: "Omar Diaz",
    email: "omar@northstar.dev",
    role: "编辑者",
    team: "平台",
    status: "paused",
    lastActive: "2 天前",
  },
];

function memberStatus(status: MemberRow["status"]) {
  if (status === "active") return <Badge tone="success">活跃</Badge>;
  if (status === "invited") return <Badge tone="info">已邀请</Badge>;
  return <Badge tone="neutral">已暂停</Badge>;
}

const memberColumns: DataGridColumn<MemberRow>[] = [
  {
    id: "name",
    accessorKey: "name",
    header: "成员",
    cell: ({ row }) => (
      <span className="demo-saas-member">
        <Avatar size="sm" fallback={row.original.name.slice(0, 1)} />
        <span>
          <strong>{row.original.name}</strong>
          <small>{row.original.email}</small>
        </span>
      </span>
    ),
  },
  { id: "role", accessorKey: "role", header: "角色" },
  { id: "team", accessorKey: "team", header: "团队" },
  {
    id: "status",
    accessorKey: "status",
    header: "状态",
    cell: ({ row }) => memberStatus(row.original.status),
  },
  { id: "lastActive", accessorKey: "lastActive", header: "最近活动" },
];

function TeamRecipe() {
  return (
    <PageRecipeFrame
      eyebrow="SAAS TEAM"
      title="团队与权限"
      description="成员、角色、席位和邀请状态使用可扫描的数据工作台呈现。"
      status={<Badge tone="info">18 / 25 席位</Badge>}
      actions={
        <Button size="sm" leadingIcon={<Icon icon={Plus} size="sm" />}>
          邀请成员
        </Button>
      }
    >
      <div className="demo-saas-team">
        <section className="demo-saas-team__main" aria-label="团队成员">
          <header className="demo-saas-page-title">
            <div>
              <span>Workspace / Team</span>
              <strong>团队</strong>
              <p>管理成员角色、团队归属和工作区访问状态。</p>
            </div>
          </header>
          <DataGrid
            data={members}
            columns={memberColumns}
            getRowId={(row) => row.id}
            aria-label="团队成员"
            enableSearch
            enableFilters={false}
            enableColumnVisibility={false}
            enableRowSelection={false}
            enablePagination={false}
            searchPlaceholder="搜索成员或邮箱"
            toolbarActions={
              <Button
                size="sm"
                variant="secondary"
                leadingIcon={<Icon icon={ShieldCheck} size="sm" />}
              >
                角色策略
              </Button>
            }
          />
        </section>

        {/* component-exception: team summary is an internal panel inside the docs preview. */}
        <aside className="demo-saas-team__side" aria-label="团队席位">
          <section className="demo-saas-team__seats">
            <div className="demo-saas-side-title">
              <strong>席位使用</strong>
              <Badge tone="warning">7 个可用</Badge>
            </div>
            <strong>18 / 25</strong>
            <Progress value={72} label="席位使用率" />
            <p>拥有编辑权限的成员会计入席位。</p>
          </section>
          <section>
            <div className="demo-saas-side-title">
              <strong>角色分布</strong>
            </div>
            <DataList
              items={[
                {
                  id: "admins",
                  title: "管理员",
                  description: "完全访问",
                  leading: <Icon icon={KeyRound} size="sm" />,
                  meta: "3",
                },
                {
                  id: "editors",
                  title: "编辑者",
                  description: "创建和修改内容",
                  leading: <Icon icon={Settings2} size="sm" />,
                  meta: "11",
                },
                {
                  id: "viewers",
                  title: "查看者",
                  description: "只读访问",
                  leading: <Icon icon={Search} size="sm" />,
                  meta: "4",
                },
              ]}
            />
          </section>
        </aside>
      </div>
    </PageRecipeFrame>
  );
}

type ProjectRow = {
  id: string;
  name: string;
  owner: string;
  environment: string;
  status: "live" | "review" | "draft";
  updated: string;
};

const projects: ProjectRow[] = [
  {
    id: "atlas",
    name: "Atlas 搜索服务",
    owner: "平台团队",
    environment: "Production",
    status: "live",
    updated: "2 分钟前",
  },
  {
    id: "billing",
    name: "计费事件管道",
    owner: "增长团队",
    environment: "Production",
    status: "review",
    updated: "18 分钟前",
  },
  {
    id: "audit",
    name: "审计日志归档",
    owner: "安全团队",
    environment: "Staging",
    status: "draft",
    updated: "昨天",
  },
  {
    id: "insights",
    name: "产品洞察任务",
    owner: "数据团队",
    environment: "Production",
    status: "live",
    updated: "周一",
  },
];

function projectStatus(status: ProjectRow["status"]) {
  if (status === "live") return <Badge tone="success">运行中</Badge>;
  if (status === "review") return <Badge tone="warning">审核中</Badge>;
  return <Badge tone="neutral">草稿</Badge>;
}

function DataListDetailRecipe() {
  const [selected, setSelected] = useState(projects[0]);

  return (
    <PageRecipeFrame
      eyebrow="SAAS DATA LIST + DETAIL"
      title="资源列表与详情"
      description="列表负责高频扫描，详情面板承载元数据、状态和活动记录。"
      status={<Badge tone="info">4 个项目</Badge>}
      actions={
        <Button size="sm" leadingIcon={<Icon icon={FolderPlus} size="sm" />}>
          新建项目
        </Button>
      }
    >
      <div className="demo-saas-resource">
        <section className="demo-saas-resource__main" aria-label="项目列表">
          <header className="demo-saas-page-title">
            <div>
              <span>Workspace / Projects</span>
              <strong>项目</strong>
              <p>选择一行查看环境、负责人和最近变更。</p>
            </div>
          </header>
          <Table
            data={projects}
            getRowKey={(row) => row.id}
            onRowClick={setSelected}
            getRowAriaLabel={(row) => `查看项目 ${row.name}`}
            columns={[
              {
                id: "name",
                header: "项目",
                cell: (row) => (
                  <span className="demo-saas-table-title">
                    <Icon icon={Database} size="sm" />
                    <strong>{row.name}</strong>
                  </span>
                ),
              },
              { id: "owner", header: "负责人", cell: (row) => row.owner },
              { id: "environment", header: "环境", cell: (row) => row.environment },
              { id: "status", header: "状态", cell: (row) => projectStatus(row.status) },
              { id: "updated", header: "更新时间", cell: (row) => row.updated },
            ]}
            caption="项目列表"
          />
        </section>

        {/* component-exception: resource detail is an internal panel inside the docs preview. */}
        <aside className="demo-saas-resource__detail" aria-label="项目详情">
          <header>
            <div>
              <span>PROJECT / {selected.id.toUpperCase()}</span>
              <strong>{selected.name}</strong>
            </div>
            {projectStatus(selected.status)}
          </header>
          <DescriptionList>
            <DescriptionItem label="负责人">{selected.owner}</DescriptionItem>
            <DescriptionItem label="环境">{selected.environment}</DescriptionItem>
            <DescriptionItem label="更新时间">{selected.updated}</DescriptionItem>
            <DescriptionItem label="运行策略">标准自动扩缩容</DescriptionItem>
          </DescriptionList>
          <div className="demo-saas-resource__tags">
            <Tag>高优先级</Tag>
            <Tag>已托管</Tag>
            <Tag>审计开启</Tag>
          </div>
          <div>
            <div className="demo-saas-side-title">
              <strong>最近活动</strong>
            </div>
            <Timeline
              aria-label="项目活动"
              items={[
                {
                  id: "deploy",
                  title: "部署成功",
                  description: "v1.8.0 / Production",
                  timestamp: selected.updated,
                  status: "success",
                  icon: <Icon icon={CheckCircle2} size="xs" />,
                },
                {
                  id: "policy",
                  title: "更新访问策略",
                  description: "新增审计日志导出权限",
                  timestamp: "昨天",
                  icon: <Icon icon={ShieldCheck} size="xs" />,
                },
                {
                  id: "created",
                  title: "项目创建",
                  description: "由平台团队创建",
                  timestamp: "11 月 18 日",
                  icon: <Icon icon={Clock3} size="xs" />,
                },
              ]}
            />
          </div>
        </aside>
      </div>
    </PageRecipeFrame>
  );
}

function EmptyWorkspaceRecipe() {
  return (
    <PageRecipeFrame
      eyebrow="SAAS EMPTY WORKSPACE"
      title="首次使用工作区"
      description="空状态不只说明没有数据，还给出最短完成路径和可执行起点。"
      status={<Badge tone="neutral">0 个项目</Badge>}
      actions={
        <Button
          size="sm"
          variant="secondary"
          leadingIcon={<Icon icon={Bell} size="sm" />}
        >
          通知设置
        </Button>
      }
    >
      <div className="demo-saas-empty">
        <div className="demo-saas-empty__stage">
          <div className="demo-saas-page-title">
            <div>
              <span>Workspace / Get started</span>
              <strong>欢迎来到 Northstar</strong>
              <p>从一个可运行模板或空白项目开始。</p>
            </div>
          </div>
          <EmptyState
            icon={<Icon icon={Sparkles} size="lg" />}
            title="还没有项目"
            description="创建第一个项目后，运行、成员和审计数据会在这里汇总。"
            action={
              <div className="demo-saas-empty__actions">
                <Button size="sm" leadingIcon={<Icon icon={Plus} size="sm" />}>
                  创建项目
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  leadingIcon={<Icon icon={Building2} size="sm" />}
                >
                  从模板开始
                </Button>
              </div>
            }
          />
        </div>

        <div className="demo-saas-empty__checklist">
          <section>
            <div className="demo-saas-side-title">
              <strong>快速开始</strong>
              <Badge tone="info">3 步</Badge>
            </div>
            <CheckList
              items={[
                { label: "创建工作区", complete: true },
                { label: "邀请团队成员" },
                { label: "运行第一个项目" },
              ]}
            />
          </section>
          <section>
            <div className="demo-saas-side-title">
              <strong>推荐模板</strong>
            </div>
            <DataList
              items={[
                {
                  id: "ai-support",
                  title: "AI 客服工作台",
                  description: "对话、知识库和升级流程",
                  leading: <Icon icon={Sparkles} size="sm" />,
                  trailing: <Icon icon={ArrowRight} size="sm" />,
                },
                {
                  id: "ops",
                  title: "运营监控面板",
                  description: "关键指标、运行和告警",
                  leading: <Icon icon={LayoutDashboard} size="sm" />,
                  trailing: <Icon icon={ArrowRight} size="sm" />,
                },
              ]}
            />
          </section>
        </div>
      </div>
    </PageRecipeFrame>
  );
}

export function SaaSWorkspaceRecipes() {
  return (
    <>
      {/* component-exception: SaaS recipe previews are embedded inside the docs main landmark. */}
      <Tabs defaultValue="dashboard" className="demo-saas-recipes">
        <div className="demo-ai-recipes__toolbar">
          <TabsList aria-label="SaaS 页面配方">
            <TabsTrigger value="dashboard">
              <LayoutDashboard size={13} aria-hidden="true" />
              仪表盘
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings2 size={13} aria-hidden="true" />
              设置
            </TabsTrigger>
            <TabsTrigger value="team">
              <Users size={13} aria-hidden="true" />
              团队
            </TabsTrigger>
            <TabsTrigger value="data">
              <Database size={13} aria-hidden="true" />
              列表与详情
            </TabsTrigger>
            <TabsTrigger value="empty">
              <Sparkles size={13} aria-hidden="true" />
              空工作区
            </TabsTrigger>
          </TabsList>
          <span>页面级组合 · React Hook Form + Zod</span>
        </div>
        <TabsContent value="dashboard">
          <DashboardRecipe />
        </TabsContent>
        <TabsContent value="settings">
          <SettingsRecipe />
        </TabsContent>
        <TabsContent value="team">
          <TeamRecipe />
        </TabsContent>
        <TabsContent value="data">
          <DataListDetailRecipe />
        </TabsContent>
        <TabsContent value="empty">
          <EmptyWorkspaceRecipe />
        </TabsContent>
      </Tabs>
    </>
  );
}
