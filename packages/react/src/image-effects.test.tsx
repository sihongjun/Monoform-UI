import { createRef } from "react";
import { act, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { ImageGeneration, ThemeProvider, type ImageGenerationHandle } from "./index";

const images = ["/preview-a.svg", "/preview-b.svg"];

describe("ImageGeneration", () => {
  it("keeps the image accessible and shows a localized fallback without WebGL", () => {
    vi.useFakeTimers();
    const ref = createRef<ImageGenerationHandle>();

    try {
      render(
        <ThemeProvider>
          <ImageGeneration ref={ref} images={images} aria-label="产品图像预览">
            <img src="/preview-a.svg" alt="抽象轨道装置" />
          </ImageGeneration>
        </ThemeProvider>,
      );

      const group = screen.getByRole("group", { name: "产品图像预览" });
      expect(group).toHaveAttribute("data-phase", "fallback");
      expect(screen.getByRole("img", { name: "抽象轨道装置" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent(
        "当前环境无法播放图像动态效果，已显示静态预览",
      );
      expect(ref.current).not.toBeNull();
      expect(ref.current?.isImageActive()).toBe(false);

      act(() => {
        ref.current?.triggerReveal({ hold: "manual" });
      });
      expect(group).toHaveAttribute("data-phase", "revealing");
      expect(ref.current?.isImageActive()).toBe(true);

      act(() => {
        vi.advanceTimersByTime(900);
      });
      expect(group).toHaveAttribute("data-phase", "visible");

      act(() => {
        ref.current?.triggerRegenerate({ durationMs: 1800 });
      });
      expect(group).toHaveAttribute("data-phase", "regenerating");

      act(() => {
        vi.advanceTimersByTime(1600);
      });
      expect(group).toHaveAttribute("data-phase", "visible");

      act(() => {
        ref.current?.triggerHide();
      });
      expect(group).toHaveAttribute("data-phase", "hiding");

      act(() => {
        vi.advanceTimersByTime(650);
      });
      expect(group).toHaveAttribute("data-phase", "idle");
      expect(ref.current?.isImageActive()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("uses the English dictionary and merges a custom image message", () => {
    render(
      <ThemeProvider
        locale="en-US"
        messages={{
          effects: {
            imageGeneration: {
              fallback: "Static image preview",
            },
          },
        }}
      >
        <ImageGeneration images={images}>
          <img src="/preview-a.svg" alt="Abstract orbital object" />
        </ImageGeneration>
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("group", { name: "Image generation effect" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Static image preview");
  });

  it("keeps reveal and hide controls functional with reduced motion", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));
    const ref = createRef<ImageGenerationHandle>();

    try {
      render(
        <ThemeProvider>
          <ImageGeneration ref={ref} images={images}>
            <img src="/preview-a.svg" alt="减少动态效果预览" />
          </ImageGeneration>
        </ThemeProvider>,
      );

      const group = screen.getByRole("group");
      expect(group).toHaveAttribute("data-phase", "reduced-motion");

      act(() => {
        ref.current?.triggerReveal({ hold: "manual" });
      });
      expect(group).toHaveAttribute("data-phase", "visible");

      act(() => {
        ref.current?.triggerHide();
      });
      expect(group).toHaveAttribute("data-phase", "idle");
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
