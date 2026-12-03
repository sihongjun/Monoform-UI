import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AgentInput, ThemeProvider, type AgentInputParameter } from "./index";

const models = [
  { value: "gpt-5", label: "GPT-5" },
  { value: "deepseek", label: "DeepSeek V4" },
];

const parameters: AgentInputParameter[] = [
  {
    name: "mode",
    label: "运行模式",
    defaultValue: "agent",
    options: [
      { value: "agent", label: "智能体" },
      { value: "research", label: "深度研究" },
    ],
  },
];

describe("AgentInput", () => {
  it("submits the text, model and parameters with Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ThemeProvider>
        <AgentInput models={models} parameters={parameters} onSubmit={onSubmit} />
      </ThemeProvider>,
    );

    const input = screen.getByPlaceholderText("让智能体帮你完成什么？");
    await user.type(input, "分析失败运行");
    await user.keyboard("{Enter}");

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        value: "分析失败运行",
        model: "gpt-5",
        parameters: { mode: "agent" },
        files: [],
      }),
    );
    await waitFor(() => expect(input).toHaveValue(""));
  });

  it("keeps Shift + Enter as a new line and changes model options", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <AgentInput models={models} parameters={parameters} onSubmit={() => undefined} />
      </ThemeProvider>,
    );

    const input = screen.getByPlaceholderText("让智能体帮你完成什么？");
    await user.type(input, "第一行{Shift>}{Enter}{/Shift}第二行");
    expect(input).toHaveValue("第一行\n第二行");

    await user.click(screen.getByRole("combobox", { name: "模型: GPT-5" }));
    await user.click(screen.getByRole("option", { name: "DeepSeek V4" }));
    expect(
      screen.getByRole("combobox", { name: "模型: DeepSeek V4" }),
    ).toBeInTheDocument();
  });

  it("attaches files and includes them in the payload", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ThemeProvider>
        <AgentInput
          models={models}
          parameters={parameters}
          defaultValue="总结附件"
          onSubmit={onSubmit}
        />
      </ThemeProvider>,
    );

    const file = new File(["trace"], "trace.json", { type: "application/json" });
    await user.upload(screen.getByLabelText("选择附件"), file);
    expect(screen.getByText("trace.json")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "发送消息" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ files: [file] })),
    );
  });

  it("supports explicit Border Beam states", () => {
    const { container, rerender } = render(
      <ThemeProvider>
        <AgentInput
          beam="line"
          beamColorVariant="ocean"
          models={models}
          onSubmit={() => undefined}
        />
      </ThemeProvider>,
    );

    expect(container.querySelector(".mf-agent-input-beam")).toBeInTheDocument();
    expect(
      screen.getByRole("form", { name: "让智能体帮你完成什么？" }),
    ).toBeInTheDocument();

    rerender(
      <ThemeProvider>
        <AgentInput beam="none" models={models} onSubmit={() => undefined} />
      </ThemeProvider>,
    );
    expect(container.querySelector(".mf-agent-input-beam")).not.toBeInTheDocument();
  });
});
