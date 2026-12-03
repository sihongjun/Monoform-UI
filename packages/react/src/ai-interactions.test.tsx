import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ApprovalRequest,
  ClarificationPrompt,
  ContextMeter,
  ModelSelector,
  PlanReview,
  ThemeProvider,
} from "./index";

const clarificationOptions = [
  { value: "safe", label: "安全优先", description: "先观察一轮" },
  { value: "fast", label: "快速修复", description: "立即发布" },
];

describe("AI interaction components", () => {
  it("submits one clarification choice", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <ThemeProvider>
        <ClarificationPrompt options={clarificationOptions} onSubmit={onSubmit} />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("radio", { name: /安全优先/ }));
    await user.click(screen.getByRole("button", { name: "继续" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith("safe"));
  });

  it("supports multiple clarification choices", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <ThemeProvider>
        <ClarificationPrompt
          mode="multiple"
          options={clarificationOptions}
          onSubmit={onSubmit}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("checkbox", { name: /安全优先/ }));
    await user.click(screen.getByRole("checkbox", { name: /快速修复/ }));
    await user.click(screen.getByRole("button", { name: "继续" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(["safe", "fast"]));
  });

  it("moves clarification radio selection with arrow keys", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ClarificationPrompt options={clarificationOptions} onSubmit={() => undefined} />
      </ThemeProvider>,
    );

    const safe = screen.getByRole("radio", { name: /安全优先/ });
    const fast = screen.getByRole("radio", { name: /快速修复/ });
    safe.focus();
    await user.keyboard("{ArrowDown}");
    expect(fast).toHaveFocus();
    expect(fast).toHaveAttribute("aria-checked", "true");
    expect(safe).toHaveAttribute("aria-checked", "false");
  });

  it("runs approval decisions and renders terminal status", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const { rerender } = render(
      <ThemeProvider>
        <ApprovalRequest
          title="允许部署"
          onApprove={onApprove}
          onReject={() => undefined}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "批准" }));
    await waitFor(() => expect(onApprove).toHaveBeenCalled());

    rerender(
      <ThemeProvider>
        <ApprovalRequest title="允许部署" status="approved" />
      </ThemeProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("已批准");
    expect(screen.queryByRole("button", { name: "批准" })).not.toBeInTheDocument();
  });

  it("reviews a plan and requests changes", async () => {
    const user = userEvent.setup();
    const onRequestChanges = vi.fn();
    render(
      <ThemeProvider>
        <PlanReview
          steps={[
            { id: "scan", label: "扫描代码" },
            { id: "verify", label: "运行验证" },
          ]}
          onRequestChanges={onRequestChanges}
          onApprove={() => undefined}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText("扫描代码")).toBeInTheDocument();
    expect(screen.getByText("运行验证")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "调整计划" }));
    await waitFor(() => expect(onRequestChanges).toHaveBeenCalled());
  });

  it("switches models from the rich model selector", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ThemeProvider>
        <ModelSelector
          options={[
            {
              value: "gpt-5",
              label: "GPT-5",
              description: "通用推理",
              contextWindow: "128K",
            },
            {
              value: "local",
              label: "本地模型",
              description: "本地运行",
              contextWindow: "32K",
            },
          ]}
          onValueChange={onValueChange}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "模型: GPT-5" }));
    await user.click(screen.getByRole("option", { name: /本地模型/ }));
    expect(onValueChange).toHaveBeenCalledWith("local");
    expect(screen.getByRole("button", { name: "模型: 本地模型" })).toBeInTheDocument();
  });

  it("supports keyboard navigation in the model listbox", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ThemeProvider>
        <ModelSelector
          options={[
            { value: "gpt-5", label: "GPT-5", description: "通用推理" },
            { value: "local", label: "本地模型", description: "本地运行" },
          ]}
          onValueChange={onValueChange}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "模型: GPT-5" }));
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /GPT-5/ })).toHaveFocus(),
    );
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: /本地模型/ })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("local");
    expect(screen.getByRole("button", { name: "模型: 本地模型" })).toHaveFocus();
  });

  it("reports context usage and warning thresholds", () => {
    render(
      <ThemeProvider>
        <ContextMeter used={120} limit={128} reserved={4} />
      </ThemeProvider>,
    );

    const meter = screen.getByRole("meter", { name: "上下文使用量" });
    expect(meter).toHaveAttribute("aria-valuenow", "120");
    expect(meter).toHaveAttribute("aria-valuemax", "128");
    expect(meter).toHaveAttribute("data-tone", "danger");
    expect(meter).toHaveAttribute("aria-valuetext", "已使用 120，上限 128");
  });
});
