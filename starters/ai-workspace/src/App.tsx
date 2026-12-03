import {
  AgentInput,
  ChatMessage,
  ChatThread,
  ContextMeter,
  ModelSelector,
} from "@monoform-ui/react/ai";
import { Surface } from "@monoform-ui/react/backgrounds";
import {
  AppShell,
  Badge,
  Button,
  Container,
  Grid,
  NavMenu,
  PageHeader,
  Sidebar,
  Stack,
  Text,
  type NavMenuGroup,
} from "@monoform-ui/react/core";
import { Bot, MessageSquare, Plus, Sparkles } from "lucide-react";

const navigation: NavMenuGroup[] = [
  {
    id: "workspace",
    label: "AI Workspace",
    items: [
      { id: "chat", label: "对话", href: "#chat" },
      { id: "runs", label: "任务", href: "#runs" },
      { id: "knowledge", label: "知识库", href: "#knowledge" },
    ],
  },
];

export function App() {
  return (
    <AppShell
      header={
        <Stack direction="row" align="center" justify="space-between">
          <Stack direction="row" gap="2" align="center">
            <Sparkles size={16} aria-hidden="true" />
            <strong>Monoform Agent</strong>
          </Stack>
          <Badge tone="success">在线</Badge>
        </Stack>
      }
      sidebar={
        <Sidebar header={<Text weight="medium">AI 工作区</Text>}>
          <NavMenu groups={navigation} activeId="chat" />
        </Sidebar>
      }
    >
      <Container size="xl">
        <Stack gap="5">
          <PageHeader
            title="研究协作空间"
            description="消息、工具执行、上下文和模型设置保持在同一个工作平面。"
            actions={
              <Badge tone="info" dot>
                运行中
              </Badge>
            }
          />
          <Grid columns="minmax(0, 1fr) 280px" gap="4" align="start">
            <Surface preset="raised">
              <Stack gap="4">
                <ChatThread aria-label="AI 对话">
                  <ChatMessage role="user" name="你">
                    分析最近 24 小时的失败运行，并给出修复优先级。
                  </ChatMessage>
                  <ChatMessage
                    role="assistant"
                    name="Monoform Agent"
                    avatar={<Bot size={15} aria-hidden="true" />}
                    status="complete"
                  >
                    <Text as="p">
                      5 次失败来自知识库检索超时。建议先调整超时与重试，再刷新过期凭证。
                    </Text>
                  </ChatMessage>
                </ChatThread>
                <AgentInput
                  models={[
                    { value: "gpt-5", label: "GPT-5" },
                    { value: "local", label: "本地模型" },
                  ]}
                  parameters={[
                    {
                      name: "mode",
                      label: "运行模式",
                      defaultValue: "agent",
                      options: [
                        { value: "agent", label: "智能体" },
                        { value: "research", label: "深度研究" },
                      ],
                    },
                  ]}
                  placeholder="继续追问，或让智能体执行下一步…"
                  onSubmit={() => undefined}
                />
              </Stack>
            </Surface>
            <Stack gap="4">
              <Surface preset="plain">
                <Stack gap="4">
                  <Stack direction="row" gap="2" align="center">
                    <MessageSquare size={15} aria-hidden="true" />
                    <Text weight="medium">上下文</Text>
                  </Stack>
                  <ModelSelector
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
                  <ContextMeter used={72000} limit={128000} reserved={8000} />
                  <Text as="p" size="sm" tone="muted">
                    最近结果来自 3 个工具调用和 2 个内部知识来源。
                  </Text>
                </Stack>
              </Surface>
              <Surface preset="plain">
                <Stack gap="3">
                  <Text weight="medium">新对话</Text>
                  <Text as="p" size="sm" tone="muted">
                    为不同任务创建独立上下文，避免历史消息互相干扰。
                  </Text>
                  <Button
                    size="sm"
                    variant="secondary"
                    leadingIcon={<Plus size={14} aria-hidden="true" />}
                  >
                    新建会话
                  </Button>
                </Stack>
              </Surface>
            </Stack>
          </Grid>
        </Stack>
      </Container>
    </AppShell>
  );
}
