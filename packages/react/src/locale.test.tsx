import { render, screen } from "@testing-library/react";
import { AIStatusPill, SearchInput, Spinner, ThemeProvider, useLocale } from "./index";

function LocaleProbe() {
  const { locale, formatDate, formatNumber } = useLocale();
  return (
    <output>
      {locale} |{" "}
      {formatDate(new Date(2026, 10, 7), {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}{" "}
      | {formatNumber(12345.6, { maximumFractionDigits: 1 })}
    </output>
  );
}

describe("locale", () => {
  it("uses Simplified Chinese by default", () => {
    render(
      <ThemeProvider>
        <SearchInput aria-label="组件搜索" />
        <Spinner />
        <AIStatusPill state="thinking" />
        <LocaleProbe />
      </ThemeProvider>,
    );

    expect(document.querySelector(".mf-root")).toHaveAttribute("lang", "zh-CN");
    expect(screen.getByRole("searchbox", { name: "组件搜索" })).toHaveAttribute(
      "placeholder",
      "搜索…",
    );
    expect(screen.getByRole("status", { name: "加载中" })).toBeInTheDocument();
    expect(screen.getAllByRole("status")[1]).toHaveTextContent("思考中…");
    expect(screen.getByText(/2026年11月7日/)).toBeInTheDocument();
  });

  it("restores English through the locale prop", () => {
    render(
      <ThemeProvider locale="en-US">
        <SearchInput aria-label="Component search" />
        <Spinner />
        <AIStatusPill state="searching" />
      </ThemeProvider>,
    );

    expect(document.querySelector(".mf-root")).toHaveAttribute("lang", "en-US");
    expect(screen.getByRole("searchbox", { name: "Component search" })).toHaveAttribute(
      "placeholder",
      "Search...",
    );
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "" })).toHaveTextContent("Searching...");
  });

  it("merges partial messages and keeps explicit props authoritative", () => {
    render(
      <ThemeProvider
        messages={{
          common: { loading: "正在准备" },
          forms: { searchPlaceholder: "查找内容" },
        }}
      >
        <Spinner />
        <SearchInput aria-label="默认搜索" />
        <SearchInput aria-label="自定义搜索" placeholder="仅搜索名称" />
        <AIStatusPill state="error" />
      </ThemeProvider>,
    );

    expect(screen.getByRole("status", { name: "正在准备" })).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "默认搜索" })).toHaveAttribute(
      "placeholder",
      "查找内容",
    );
    expect(screen.getByRole("searchbox", { name: "自定义搜索" })).toHaveAttribute(
      "placeholder",
      "仅搜索名称",
    );
    expect(screen.getByRole("status", { name: "" })).toHaveTextContent("连接已中断");
  });
});
