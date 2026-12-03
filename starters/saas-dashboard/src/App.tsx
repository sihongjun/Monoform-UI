import {
  AppShell,
  Badge,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  NavMenu,
  PageBreadcrumb,
  PageHeader,
  Sidebar,
  Stack,
  Text,
  type NavMenuGroup,
} from "@monoform-ui/react/core";
import { Table, type TableColumn } from "@monoform-ui/react/data";
import {
  Activity,
  ArrowRight,
  Command,
  Database,
  LayoutDashboard,
  Plus,
  Settings2,
  Users,
} from "lucide-react";

type Run = {
  id: string;
  task: string;
  owner: string;
  status: "healthy" | "warning";
  duration: string;
};

const navigation: NavMenuGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { id: "overview", label: "概览", href: "#overview" },
      { id: "runs", label: "运行", href: "#runs" },
      { id: "team", label: "团队", href: "#team" },
      { id: "settings", label: "设置", href: "#settings" },
    ],
  },
];

const runs: Run[] = [
  {
    id: "1042",
    task: "刷新搜索索引",
    owner: "平台团队",
    status: "healthy",
    duration: "42 秒",
  },
  {
    id: "1041",
    task: "同步计费事件",
    owner: "增长团队",
    status: "warning",
    duration: "1.8 分钟",
  },
  {
    id: "1040",
    task: "导出审计日志",
    owner: "安全团队",
    status: "healthy",
    duration: "18 秒",
  },
];

const columns: Array<TableColumn<Run>> = [
  { id: "task", header: "任务", cell: (row) => row.task },
  { id: "owner", header: "负责人", cell: (row) => row.owner },
  {
    id: "status",
    header: "状态",
    cell: (row) => (
      <Badge tone={row.status === "healthy" ? "success" : "warning"}>
        {row.status === "healthy" ? "正常" : "需关注"}
      </Badge>
    ),
  },
  { id: "duration", header: "耗时", cell: (row) => row.duration },
];

export function App() {
  return (
    <AppShell
      header={
        <Stack direction="row" align="center" justify="space-between">
          <Stack direction="row" gap="2" align="center">
            <Command size={16} aria-hidden="true" />
            <strong>Northstar</strong>
          </Stack>
          <Button size="sm" leadingIcon={<Plus size={14} aria-hidden="true" />}>
            新建运行
          </Button>
        </Stack>
      }
      sidebar={
        <Sidebar header={<Text weight="medium">工作区</Text>}>
          <NavMenu groups={navigation} activeId="overview" />
        </Sidebar>
      }
    >
      <Container size="xl">
        <Stack gap="6">
          <PageHeader
            breadcrumbs={
              <PageBreadcrumb
                items={[
                  { id: "workspace", label: "Workspace", href: "#overview" },
                  { id: "overview", label: "概览" },
                ]}
              />
            }
            title="运行概览"
            description="监控关键指标、运行成功率和最近活动。"
            status={<Badge tone="success">系统正常</Badge>}
            actions={
              <Button
                size="sm"
                variant="secondary"
                leadingIcon={<Settings2 size={14} aria-hidden="true" />}
              >
                视图设置
              </Button>
            }
          />
          <Grid columns={4} gap="4">
            {[
              { label: "活跃运行", value: "128", icon: <Activity size={15} /> },
              { label: "成功率", value: "99.2%", icon: <LayoutDashboard size={15} /> },
              { label: "团队成员", value: "18", icon: <Users size={15} /> },
              { label: "数据源", value: "24", icon: <Database size={15} /> },
            ].map((metric) => (
              <Card key={metric.label}>
                <CardContent>
                  <Stack gap="2">
                    <Stack direction="row" gap="2" align="center">
                      {metric.icon}
                      <Text size="sm" tone="muted">
                        {metric.label}
                      </Text>
                    </Stack>
                    <Text size="lg" weight="medium">
                      {metric.value}
                    </Text>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Grid>
          <Card>
            <CardContent>
              <Stack gap="4">
                <Stack direction="row" justify="space-between" align="center">
                  <Stack gap="1">
                    <Text weight="medium">最近运行</Text>
                    <Text size="sm" tone="muted">
                      高优先级任务和需要关注的异常。
                    </Text>
                  </Stack>
                  <Button
                    size="sm"
                    variant="ghost"
                    trailingIcon={<ArrowRight size={14} aria-hidden="true" />}
                  >
                    查看全部
                  </Button>
                </Stack>
                <Table
                  data={runs}
                  getRowKey={(row) => row.id}
                  columns={columns}
                  caption="最近运行"
                />
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </AppShell>
  );
}
