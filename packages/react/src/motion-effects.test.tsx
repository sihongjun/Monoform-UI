import { render, screen } from "@testing-library/react";
import {
  BotAvatar,
  BorderBeam,
  MetalFx,
  ThemeProvider,
  ThinkingOrb,
  ThinkingOrbStatus,
  VoiceBeam,
  VoiceRing,
} from "./index";

describe("motion effects", () => {
  it("wraps content with a beam and keeps the child interactive", () => {
    render(
      <ThemeProvider>
        <BorderBeam size="line">
          <button type="button">生成摘要</button>
        </BorderBeam>
      </ThemeProvider>,
    );

    expect(screen.getByRole("button", { name: "生成摘要" })).toBeInTheDocument();
  });

  it("provides Chinese accessible names for animated indicators", () => {
    render(
      <ThemeProvider>
        <ThinkingOrb state="searching" size={20} />
        <VoiceRing state="listening" size={80} />
        <BotAvatar type="flower" state="working" />
      </ThemeProvider>,
    );

    expect(screen.getByRole("img", { name: "正在搜索" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "语音环正在聆听" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "花朵机器人，工作中" })).toBeInTheDocument();
  });

  it("applies the Mono Flat material by default and supports optional materials", () => {
    const { rerender } = render(
      <ThemeProvider>
        <BotAvatar type="flower" state="working" />
      </ThemeProvider>,
    );

    const monoAvatar = screen.getByRole("img", { name: "花朵机器人，工作中" });
    expect(monoAvatar).toHaveClass("mf-bot-avatar--mono-flat");
    expect(monoAvatar).toHaveAttribute("data-mf-bot-material", "mono-flat");

    rerender(
      <ThemeProvider>
        <BotAvatar material="default" type="flower" state="working" />
      </ThemeProvider>,
    );

    const baseAvatar = screen.getByRole("img", { name: "花朵机器人，工作中" });
    expect(baseAvatar).not.toHaveClass("mf-bot-avatar--mono-chrome");
    expect(baseAvatar).toHaveAttribute("data-mf-bot-material", "default");
  });

  it("renders compact horizontal orb statuses with localized live labels", () => {
    const { container, rerender } = render(
      <ThemeProvider>
        <ThinkingOrbStatus state="searching" size={20} elapsed="2.4 秒" />
        <ThinkingOrbStatus
          state="connecting"
          label="正在接入数据源"
          aria-label="数据源连接状态"
        />
      </ThemeProvider>,
    );

    const statuses = screen.getAllByRole("status");
    expect(statuses[0]).toHaveTextContent("正在搜索");
    expect(statuses[0]).toHaveTextContent("2.4 秒");
    expect(statuses[0]).toHaveAttribute("data-size", "20");
    expect(statuses[0]).toHaveAttribute("aria-live", "polite");
    expect(statuses[1]).toHaveAccessibleName("数据源连接状态");
    expect(statuses[1]).toHaveAttribute("data-size", "32");

    const canvases = container.querySelectorAll(".mf-thinking-orb-status canvas");
    expect(canvases[0]).toHaveAttribute("aria-hidden", "true");
    expect(canvases[0]).toHaveStyle({ width: "20px", height: "20px" });
    expect(canvases[1]).toHaveStyle({ width: "32px", height: "32px" });
    expect(screen.queryByRole("img")).not.toBeInTheDocument();

    rerender(
      <ThemeProvider locale="en-US">
        <ThinkingOrbStatus state="composing" />
      </ThemeProvider>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Composing");
  });

  it("keeps voice and metal children accessible", () => {
    render(
      <ThemeProvider>
        <VoiceBeam level={0.2}>
          <div>语音输入区域</div>
        </VoiceBeam>
        <MetalFx preset="silver">
          <button type="button">升级</button>
        </MetalFx>
      </ThemeProvider>,
    );

    expect(screen.getByText("语音输入区域")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "升级" })).toBeInTheDocument();
  });
});
