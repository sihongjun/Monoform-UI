import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Button,
  EvaluationSummary,
  RunOverview,
  ThemeProvider,
  TraceViewer,
  type HarnessTraceSpan,
} from "./index";

const traceSpans: HarnessTraceSpan[] = [
  {
    id: "root",
    name: "修复失败任务",
    title: "Agent 执行",
    type: "agent",
    status: "running",
    offsetMs: 0,
    durationMs: 1420,
    input: "分析失败任务并修复策略",
    children: [
      {
        id: "model",
        name: "gpt-5",
        title: "生成排查计划",
        type: "model",
        status: "success",
        offsetMs: 120,
        durationMs: 680,
        output: "先检查错误分布，再更新重试策略。",
        attributes: [{ id: "tokens", label: "Tokens", value: "1,204" }],
      },
      {
        id: "tool",
        name: "search_runs",
        title: "检索失败运行",
        type: "tool",
        status: "error",
        offsetMs: 820,
        durationMs: 600,
        input: '{"status":"failed"}',
        output: "5 × tool_timeout",
        error: "Retrieval timed out after 600ms.",
        events: [
          {
            id: "retry",
            title: "自动重试",
            timestamp: "+600ms",
            status: "warning",
          },
        ],
      },
    ],
  },
];

function renderHarness(children: React.ReactNode) {
  return render(<ThemeProvider initialMode="light">{children}</ThemeProvider>);
}

describe("AI evaluation harness", () => {
  it("summarizes a live evaluation run", () => {
    renderHarness(
      <RunOverview
        title="回归评测 241"
        status="running"
        runId="run-241"
        model="GPT-5"
        startedAt="10:42"
        completedCases={12}
        totalCases={24}
        metrics={[
          { id: "pass", label: "通过率", value: "83%" },
          { id: "latency", label: "P95 延迟", value: "4.2s" },
        ]}
        actions={<Button size="sm">暂停</Button>}
      />,
    );

    expect(screen.getByRole("status", { name: "" })).toHaveTextContent("运行中");
    expect(screen.getByText("12 / 24")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByRole("button", { name: "暂停" })).toBeInTheDocument();
  });

  it("shows a lightweight evaluation result and failure reason", () => {
    renderHarness(
      <EvaluationSummary
        status="failed"
        title="工具调用稳定性"
        description="24 个用例中的最近一轮运行。"
        primaryScore={{ value: 83 }}
        metrics={[
          { id: "cases", label: "通过", value: 20 },
          { id: "failed", label: "失败", value: 4 },
        ]}
        reason="检索工具在 4 个用例中触发了 600ms 超时。"
      />,
    );

    expect(screen.getByText("失败", { selector: ".mf-badge" })).toBeInTheDocument();
    expect(screen.getByText("83")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("600ms 超时");
  });

  it("selects spans and exposes inputs, outputs and events", async () => {
    const user = userEvent.setup();
    const onSelectedIdChange = vi.fn();
    renderHarness(
      <TraceViewer
        aria-label="评测 Trace"
        spans={traceSpans}
        onSelectedIdChange={onSelectedIdChange}
      />,
    );

    expect(screen.getByRole("heading", { name: "Agent 执行" })).toBeInTheDocument();
    await user.click(screen.getByRole("treeitem", { name: /检索失败运行/ }));

    expect(onSelectedIdChange).toHaveBeenCalledWith(
      "tool",
      expect.objectContaining({ id: "tool" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Retrieval timed out");
    expect(screen.getByRole("tab", { name: "输入" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "输出" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "事件" })).toBeInTheDocument();
  });

  it("updates controlled run and evaluation state from props", () => {
    const { rerender } = renderHarness(
      <RunOverview title="回归评测" status="running" progress={25} />,
    );
    expect(screen.getByText("运行中")).toBeInTheDocument();

    rerender(
      <ThemeProvider initialMode="light">
        <RunOverview title="回归评测" status="succeeded" progress={100} />
      </ThemeProvider>,
    );
    expect(screen.getByText("已完成")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("uses a two-level trace flow on mobile", async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(max-width: 760px)",
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));

    try {
      renderHarness(<TraceViewer aria-label="移动 Trace" spans={traceSpans} />);
      expect(
        screen.queryByRole("heading", { name: "Agent 执行" }),
      ).not.toBeInTheDocument();
      await user.click(screen.getByRole("treeitem", { name: /检索失败运行/ }));
      expect(screen.getByRole("button", { name: "返回跨度列表" })).toBeInTheDocument();
      expect(screen.getByText("检索失败运行")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "返回跨度列表" }));
      expect(screen.getByRole("tree")).toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("supports loading and empty states", () => {
    const { rerender } = renderHarness(<TraceViewer aria-label="空 Trace" spans={[]} />);
    expect(screen.getByText("暂无执行 Trace")).toBeInTheDocument();

    rerender(
      <ThemeProvider initialMode="light">
        <TraceViewer aria-label="加载 Trace" spans={[]} loading />
      </ThemeProvider>,
    );
    expect(screen.getByText("正在加载执行 Trace")).toBeInTheDocument();
  });
});
