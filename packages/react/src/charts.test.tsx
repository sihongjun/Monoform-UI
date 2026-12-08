import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { ThemeProvider } from "./index";
import {
  BarChart,
  DonutChart,
  LineChart,
  RadialGauge,
  Sparkline,
  type ChartSeries,
} from "./charts-entry";

const trendSeries: ChartSeries[] = [
  {
    id: "requests",
    label: "请求量",
    points: [
      { x: "2026-12-01", y: 120 },
      { x: "2026-12-02", y: 148 },
      { x: "2026-12-03", y: 132 },
    ],
  },
  {
    id: "errors",
    label: "错误量",
    semanticTone: "danger",
    points: [
      { x: "2026-12-01", y: 12 },
      { x: "2026-12-02", y: 9 },
      { x: "2026-12-03", y: null },
    ],
  },
];

describe("charts", () => {
  it("renders keyboard-accessible line charts", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider initialMode="dark">
        <LineChart aria-label="请求趋势" series={trendSeries} />
      </ThemeProvider>,
    );

    await waitFor(() =>
      expect(document.querySelector(".mf-chart__line")).toBeInTheDocument(),
    );
    const plot = screen.getByRole("application", { name: "请求趋势" });
    plot.focus();
    await user.keyboard("{ArrowRight}");

    expect(document.querySelector(".mf-chart__tooltip")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /请求量/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("renders grouped and stacked bars", async () => {
    const { rerender } = render(
      <ThemeProvider>
        <BarChart aria-label="渠道对比" series={trendSeries} />
      </ThemeProvider>,
    );
    await waitFor(() =>
      expect(document.querySelectorAll(".mf-chart__bar").length).toBe(6),
    );

    rerender(
      <ThemeProvider>
        <BarChart aria-label="渠道对比" series={trendSeries} grouping="stacked" />
      </ThemeProvider>,
    );
    expect(document.querySelectorAll(".mf-chart__bar").length).toBe(6);
  });

  it("aggregates donut overflow and exposes the total", async () => {
    render(
      <ThemeProvider>
        <DonutChart
          aria-label="套餐分布"
          maxSlices={4}
          data={[
            { label: "Free", value: 40 },
            { label: "Team", value: 30 },
            { label: "Pro", value: 20 },
            { label: "Business", value: 6 },
            { label: "Enterprise", value: 4 },
          ]}
        />
      </ThemeProvider>,
    );

    expect(screen.getAllByText("其他").length).toBeGreaterThan(0);
    expect(screen.getByText("100")).toBeInTheDocument();
  });

  it("renders sparklines and radial gauges with accessible values", () => {
    render(
      <ThemeProvider initialMode="light">
        <Sparkline aria-label="活跃趋势" values={[2, 4, 3, 8]} showLast />
        <RadialGauge aria-label="配额使用" value={140} max={100} label="本月配额" />
      </ThemeProvider>,
    );

    expect(screen.getByRole("img", { name: "活跃趋势，当前值 8" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "配额使用 100" })).toBeInTheDocument();
  });

  it("has no detectable chart accessibility violations", async () => {
    const { container } = render(
      <ThemeProvider initialMode="dark">
        <Sparkline aria-label="活跃趋势" values={[2, 4, 3, 8]} />
        <LineChart aria-label="请求趋势" series={trendSeries} />
        <BarChart aria-label="渠道对比" series={trendSeries} />
        <DonutChart
          aria-label="套餐分布"
          data={[
            { label: "Team", value: 60 },
            { label: "Pro", value: 40 },
          ]}
        />
        <RadialGauge aria-label="配额使用" value={72} label="本月配额" />
      </ThemeProvider>,
    );

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
