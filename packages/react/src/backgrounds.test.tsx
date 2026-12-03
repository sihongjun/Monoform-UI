import { fireEvent, render, screen } from "@testing-library/react";
import {
  Backdrop,
  MediaBackdrop,
  Surface,
  ThemeProvider,
  backgroundAssets,
} from "./index";

describe("backgrounds and surfaces", () => {
  it("renders decorative workspace backdrops without pointer or screen-reader semantics", () => {
    const { container } = render(
      <ThemeProvider>
        <Backdrop preset="ambient" intensity="strong" motion="drift" fixed mask="top" />
      </ThemeProvider>,
    );

    const backdrop = container.querySelector(".mf-backdrop");
    expect(backdrop).toHaveAttribute("aria-hidden", "true");
    expect(backdrop).toHaveAttribute("role", "presentation");
    expect(backdrop).toHaveAttribute("data-preset", "ambient");
    expect(backdrop).toHaveAttribute("data-intensity", "strong");
    expect(backdrop).toHaveAttribute("data-motion", "drift");
    expect(backdrop).toHaveAttribute("data-mask", "top");
    expect(backdrop).toHaveAttribute("data-fixed", "true");
  });

  it("defaults to a quiet canvas with static motion", () => {
    const { container } = render(
      <ThemeProvider>
        <Backdrop />
      </ThemeProvider>,
    );

    const backdrop = container.querySelector(".mf-backdrop");
    expect(backdrop).toHaveAttribute("data-preset", "none");
    expect(backdrop).toHaveAttribute("data-intensity", "subtle");
    expect(backdrop).toHaveAttribute("data-motion", "static");
    expect(backdrop).toHaveAttribute("data-mask", "edges");
  });

  it("keeps module content interactive above every surface treatment", () => {
    render(
      <ThemeProvider>
        <Surface preset="glass" intensity="medium" aria-label="运行摘要">
          <button type="button">打开运行</button>
        </Surface>
      </ThemeProvider>,
    );

    const surface = screen.getByLabelText("运行摘要");
    expect(surface).toHaveAttribute("data-preset", "glass");
    expect(surface).toHaveAttribute("data-intensity", "medium");
    expect(screen.getByRole("button", { name: "打开运行" })).toBeInTheDocument();
  });

  it("resolves built-in media assets for the active theme with responsive formats", () => {
    const { container } = render(
      <ThemeProvider locale="zh-CN" initialMode="dark">
        <MediaBackdrop preset="orbital-field" priority>
          <h2>探索运行空间</h2>
        </MediaBackdrop>
      </ThemeProvider>,
    );

    expect(screen.getByRole("heading", { name: "探索运行空间" })).toBeInTheDocument();
    expect(container.querySelectorAll("source")).toHaveLength(4);
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      backgroundAssets["orbital-field"].dark.webp.desktop,
    );
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(container.querySelector("img")).toHaveAttribute("fetchpriority", "high");
  });

  it("supports custom light and dark media with a usable failure fallback", () => {
    const { container, rerender } = render(
      <ThemeProvider locale="zh-CN" initialMode="light">
        <MediaBackdrop
          darkSrc="/backgrounds/dark.jpg"
          lightSrc="/backgrounds/light.jpg"
          tone="light"
          fallback={<span>静态背景</span>}
        >
          <button type="button">开始检索</button>
        </MediaBackdrop>
      </ThemeProvider>,
    );

    const image = container.querySelector("img");
    expect(image).toHaveAttribute("src", "/backgrounds/light.jpg");
    expect(image).toHaveAttribute("loading", "lazy");
    expect(screen.getByRole("button", { name: "开始检索" })).toBeInTheDocument();

    fireEvent.error(image!);
    expect(container.querySelector(".mf-media-backdrop")).toHaveAttribute(
      "data-media-failed",
      "true",
    );
    expect(screen.getByText("静态背景")).toBeInTheDocument();

    rerender(
      <ThemeProvider locale="zh-CN" initialMode="dark">
        <MediaBackdrop
          darkSrc="/backgrounds/dark.jpg"
          lightSrc="/backgrounds/light.jpg"
          tone="dark"
        >
          <span>暗色内容</span>
        </MediaBackdrop>
      </ThemeProvider>,
    );

    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "/backgrounds/dark.jpg",
    );
  });
});
