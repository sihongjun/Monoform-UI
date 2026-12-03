import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AttachmentList,
  ChatMessage,
  ChatThread,
  Citation,
  MessageActions,
  ReasoningPanel,
  StreamingText,
  SuggestionList,
  ThemeProvider,
  ToolCall,
  ToolResult,
} from "./index";

describe("agent conversation", () => {
  it("renders thread roles and streaming state", () => {
    render(
      <ThemeProvider>
        <ChatThread>
          <ChatMessage role="user" name="用户">
            总结今天的运行结果
          </ChatMessage>
          <ChatMessage role="assistant" status="streaming">
            <StreamingText text="正在汇总运行结果" />
          </ChatMessage>
        </ChatThread>
      </ThemeProvider>,
    );

    expect(screen.getByRole("log", { name: "对话记录" })).toBeInTheDocument();
    expect(screen.getByText("用户")).toBeInTheDocument();
    expect(screen.getByText("正在汇总运行结果")).toBeInTheDocument();
    expect(screen.getByRole("article", { busy: true })).toBeInTheDocument();
  });

  it("runs message actions", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    const onRetry = vi.fn();
    const onFeedback = vi.fn();
    render(
      <ThemeProvider>
        <MessageActions onCopy={onCopy} onRetry={onRetry} onFeedback={onFeedback} />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "复制消息" }));
    await user.click(screen.getByRole("button", { name: "重新生成" }));
    await user.click(screen.getByRole("button", { name: "回答有帮助" }));
    expect(onCopy).toHaveBeenCalledOnce();
    expect(onRetry).toHaveBeenCalledOnce();
    expect(onFeedback).toHaveBeenCalledWith("positive");
    expect(screen.getByRole("button", { name: "已复制" })).toBeInTheDocument();
  });

  it("expands reasoning and displays tool results", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ReasoningPanel status="complete" duration="2.1 秒">
          先验证输入，再查询运行数据。
        </ReasoningPanel>
        <ToolCall
          name="search_runs"
          title="检索运行"
          status="complete"
          parameters={{ 查询: "失败运行" }}
        >
          <ToolResult status="success" output="找到 3 条记录" />
        </ToolCall>
      </ThemeProvider>,
    );

    expect(screen.queryByText("先验证输入，再查询运行数据。")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /推理过程/ }));
    expect(screen.getByText("先验证输入，再查询运行数据。")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "推理过程" })).toHaveTextContent(
      "先验证输入，再查询运行数据。",
    );
    expect(screen.getByText("检索运行")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("找到 3 条记录");
  });

  it("renders citations, attachments and suggestions", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onSuggestion = vi.fn();
    render(
      <ThemeProvider>
        <Citation index={1} title="诊断手册" source="知识库" href="#citation" />
        <AttachmentList
          files={[
            {
              id: "policy",
              name: "policy.md",
              type: "Markdown",
              size: "12 KB",
            },
          ]}
          onRemove={onRemove}
        />
        <SuggestionList
          suggestions={[
            {
              id: "next",
              label: "生成修复清单",
              onSelect: onSuggestion,
            },
          ]}
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("link", { name: /诊断手册/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "移除附件 policy.md" }));
    await user.click(screen.getByRole("button", { name: "使用建议：生成修复清单" }));
    expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ id: "policy" }));
    expect(onSuggestion).toHaveBeenCalledOnce();
  });
});
