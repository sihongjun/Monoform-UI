import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StatusToastStack, ThemeProvider, type StatusToastItem } from "./index";

const items: StatusToastItem[] = [
  {
    id: "success",
    tone: "success",
    title: "同步完成",
    message: "3 个工作区已更新。",
    duration: Number.POSITIVE_INFINITY,
  },
  {
    id: "error",
    tone: "error",
    title: "同步失败",
    message: "凭据无法验证。",
    duration: Number.POSITIVE_INFINITY,
  },
  {
    id: "warning",
    tone: "warning",
    title: "接近配额",
    message: "本月剩余 8%。",
    duration: Number.POSITIVE_INFINITY,
  },
  {
    id: "info",
    tone: "info",
    title: "版本已更新",
    message: "新组件已经可用。",
    duration: Number.POSITIVE_INFINITY,
  },
];

describe("StatusToastStack", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders a semantic status stack for all notification tones", () => {
    render(
      <ThemeProvider>
        <StatusToastStack items={items} />
      </ThemeProvider>,
    );

    expect(screen.getByRole("log", { name: "通知" })).toBeInTheDocument();
    expect(screen.getAllByRole("status")).toHaveLength(4);
    for (const tone of ["success", "error", "warning", "info"]) {
      expect(
        screen
          .getByText(items.find((item) => item.tone === tone)?.title as string)
          .closest(".mf-status-toast"),
      ).toHaveAttribute("data-tone", tone);
    }
  });

  it("dismisses through the close control and reports overflow", () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(
      <ThemeProvider>
        <StatusToastStack items={items} maxVisible={3} onDismiss={onDismiss} />
      </ThemeProvider>,
    );

    expect(onDismiss).toHaveBeenCalledWith("info");
    fireEvent.click(screen.getAllByRole("button", { name: "关闭通知" })[0]);
    act(() => vi.advanceTimersByTime(300));
    expect(onDismiss).toHaveBeenCalledWith("success");
  });
});
