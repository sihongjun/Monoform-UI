import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { extent, sum } from "d3-array";
import { scaleBand, scaleLinear, scalePoint, scaleTime } from "d3-scale";
import { arc, area as areaShape, line as lineShape, pie } from "d3-shape";
import type {
  BarChartProps,
  ChartCommonProps,
  ChartPoint,
  ChartSemanticTone,
  ChartSeries,
  ChartSlice,
  ChartValue,
  ChartXValue,
  DonutChartProps,
  LineChartProps,
  RadialGaugeProps,
  SparklineProps,
} from "./chart-types";
import { EmptyState, Spinner } from "./feedback";
import { useLocale } from "./locale";
import { cn } from "./utils";

const SERIES_COUNT = 6;
const DEFAULT_CHART_HEIGHT = 240;
const DEFAULT_SPARKLINE_HEIGHT = 40;

interface XEntry {
  key: string;
  x: ChartXValue;
  timestamp: number;
}

interface DrawPoint {
  px: number;
  py: number | null;
  point: ChartPoint;
}

function isFiniteValue(value: ChartValue): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function xKey(value: ChartXValue): string {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function timestampOf(value: ChartXValue): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function semanticColor(tone?: ChartSemanticTone) {
  if (tone === "success") return "var(--mf-green)";
  if (tone === "warning") return "var(--mf-yellow)";
  if (tone === "danger") return "var(--mf-red)";
  return undefined;
}

function seriesColor(index: number, semanticTone?: ChartSemanticTone) {
  return (
    semanticColor(semanticTone) ?? `var(--mf-chart-series-${(index % SERIES_COUNT) + 1})`
  );
}

function seriesStyle(index: number, semanticTone?: ChartSemanticTone) {
  return {
    "--mf-chart-color": seriesColor(index, semanticTone),
    "--mf-chart-series-index": index,
  } as CSSProperties;
}

function useChartDimensions(forwardedRef: ForwardedRef<HTMLDivElement>) {
  const localRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useImperativeHandle(forwardedRef, () => localRef.current as HTMLDivElement, []);

  useEffect(() => {
    const element = localRef.current;
    if (!element) return;
    const update = () =>
      setWidth(element.getBoundingClientRect().width || element.clientWidth || 640);
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref: localRef, width };
}

function normalizedSeries(series: ChartSeries[]) {
  return series.map((item, index) => ({
    ...item,
    index,
    points: item.points.filter(
      (point) =>
        point.y === null || typeof point.y !== "number" || Number.isFinite(point.y),
    ),
  }));
}

function uniqueXEntries(
  series: Array<ReturnType<typeof normalizedSeries>[number]>,
  time: boolean,
) {
  const entries = new Map<string, XEntry>();
  for (const item of series) {
    for (const point of item.points) {
      const key = xKey(point.x);
      if (!entries.has(key)) {
        entries.set(key, { key, x: point.x, timestamp: timestampOf(point.x) });
      }
    }
  }
  return [...entries.values()].sort((left, right) =>
    time ? left.timestamp - right.timestamp : 0,
  );
}

function truncateLabel(value: string, maxLength: number) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value;
}

function chartDataLabel(
  x: ChartXValue,
  point: ChartPoint | undefined,
  formatX: ChartCommonProps["formatX"],
  fallback: (value: ChartXValue) => string,
) {
  return formatX?.(x, point) ?? point?.label ?? fallback(x);
}

function ChartDataTable({
  label,
  series,
  formatValue,
  formatX,
}: {
  label: string;
  series: ChartSeries[];
  formatValue?: ChartCommonProps["formatValue"];
  formatX?: ChartCommonProps["formatX"];
}) {
  const { messages } = useLocale();
  const normalized = normalizedSeries(series);
  const entries = uniqueXEntries(normalized, false);
  return (
    <div className="mf-visually-hidden">
      <table>
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{messages.charts.labelColumn}</th>
            {series.map((item) => (
              <th key={item.id} scope="col">
                {item.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const point = series
              .map((item) =>
                item.points.find((candidate) => xKey(candidate.x) === entry.key),
              )
              .find(Boolean);
            return (
              <tr key={entry.key}>
                <th scope="row">
                  {formatX?.(entry.x, point) ?? point?.label ?? String(entry.x)}
                </th>
                {series.map((item) => {
                  const matched = item.points.find(
                    (candidate) => xKey(candidate.x) === entry.key,
                  );
                  return (
                    <td key={item.id}>
                      {isFiniteValue(matched?.y ?? null)
                        ? (formatValue?.(matched!.y as number, matched) ??
                          String(matched!.y))
                        : "—"}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ChartSeriesLegend({
  series,
  hidden,
  onToggle,
}: {
  series: Array<ReturnType<typeof normalizedSeries>[number]>;
  hidden: Set<string>;
  onToggle: (id: string) => void;
}) {
  const { messages } = useLocale();
  return (
    <div className="mf-chart__legend" role="group" aria-label={messages.charts.legend}>
      {series.map((item) => (
        <button
          type="button"
          key={item.id}
          className="mf-chart__legend-item"
          aria-pressed={!hidden.has(item.id)}
          onClick={() => onToggle(item.id)}
        >
          <span
            className="mf-chart__swatch"
            style={seriesStyle(item.index, item.semanticTone)}
          />
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

function ChartTooltip({
  x,
  width,
  children,
}: {
  x: number;
  width: number;
  children: ReactNode;
}) {
  const boundedX = Math.min(Math.max(x, 88), Math.max(width - 88, 88));
  return (
    <div className="mf-chart__tooltip" style={{ left: boundedX }} aria-hidden="true">
      {children}
    </div>
  );
}

function ChartTooltipRow({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) {
  return (
    <span className="mf-chart__tooltip-row">
      <span
        className="mf-chart__swatch"
        style={{ "--mf-chart-color": color } as CSSProperties}
      />
      <span>{label}</span>
      <strong>{value}</strong>
    </span>
  );
}

function ChartEmpty({ height, message }: { height: number; message: ReactNode }) {
  return (
    <div className="mf-chart__state" style={{ height }}>
      <EmptyState title={message} />
    </div>
  );
}

function ChartLoading({ height }: { height: number }) {
  return (
    <div className="mf-chart__state" style={{ height }}>
      <Spinner />
    </div>
  );
}

function nearestIndex(values: number[], target: number) {
  let best = 0;
  let distance = Number.POSITIVE_INFINITY;
  values.forEach((value, index) => {
    const nextDistance = Math.abs(value - target);
    if (nextDistance < distance) {
      best = index;
      distance = nextDistance;
    }
  });
  return best;
}

export const Sparkline = forwardRef<HTMLDivElement, SparklineProps>(
  (
    {
      values,
      height = DEFAULT_SPARKLINE_HEIGHT,
      area = false,
      showLast = false,
      semanticTone,
      loading = false,
      emptyMessage,
      "aria-label": ariaLabel,
      formatValue,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const { messages, formatNumber } = useLocale();
    const { ref: chartRef, width } = useChartDimensions(ref);
    const finiteValues = values.filter(isFiniteValue);
    const margin = 3;
    const innerWidth = Math.max(width - margin * 2, 0);
    const innerHeight = Math.max(height - margin * 2, 0);
    const domain = extent(finiteValues);
    const min = domain[0] ?? 0;
    const max = domain[1] ?? min + 1;
    const safeMax = min === max ? min + 1 : max;
    const x = scaleLinear()
      .domain([0, Math.max(values.length - 1, 1)])
      .range([margin, margin + innerWidth]);
    const y = scaleLinear()
      .domain([min, safeMax])
      .range([margin + innerHeight, margin]);
    const points = values.map((value, index) => ({
      px: x(index),
      py: isFiniteValue(value) ? y(value) : null,
    }));
    const lineGenerator = lineShape<{ px: number; py: number | null }>()
      .defined((point) => point.py !== null)
      .x((point) => point.px)
      .y((point) => point.py ?? 0);
    const areaGenerator = areaShape<{ px: number; py: number | null }>()
      .defined((point) => point.py !== null)
      .x((point) => point.px)
      .y0(margin + innerHeight)
      .y1((point) => point.py ?? 0);
    const lastValue = [...values].reverse().find(isFiniteValue);
    const valueLabel =
      lastValue !== undefined
        ? (formatValue?.(lastValue) ?? formatNumber(lastValue))
        : undefined;

    return (
      <div
        ref={chartRef}
        className={cn("mf-chart", "mf-sparkline", className)}
        style={{ height, ...style }}
        role="img"
        aria-label={
          ariaLabel +
          (valueLabel ? `，${messages.charts.currentValue} ${valueLabel}` : "")
        }
        {...props}
      >
        {loading ? (
          <ChartLoading height={height} />
        ) : finiteValues.length === 0 ? (
          <ChartEmpty height={height} message={emptyMessage ?? messages.charts.empty} />
        ) : width > 0 ? (
          <svg
            className="mf-chart__svg"
            width={width}
            height={height}
            aria-hidden="true"
            style={seriesStyle(0, semanticTone)}
          >
            {area ? (
              <path className="mf-chart__area" d={areaGenerator(points) ?? undefined} />
            ) : null}
            <path className="mf-chart__line" d={lineGenerator(points) ?? undefined} />
            {showLast && points.at(-1)?.py !== null ? (
              <circle
                className="mf-chart__point"
                cx={points.at(-1)!.px}
                cy={points.at(-1)!.py!}
                r={2.5}
              />
            ) : null}
          </svg>
        ) : null}
      </div>
    );
  },
);
Sparkline.displayName = "Sparkline";

export const LineChart = forwardRef<HTMLDivElement, LineChartProps>(
  (
    {
      series,
      height = DEFAULT_CHART_HEIGHT,
      xScale = "time",
      area = false,
      showLegend = true,
      loading = false,
      emptyMessage,
      "aria-label": ariaLabel,
      formatValue,
      formatX,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const { messages, formatDate, formatNumber } = useLocale();
    const { ref: chartRef, width } = useChartDimensions(ref);
    const normalized = useMemo(() => normalizedSeries(series), [series]);
    const [hidden, setHidden] = useState<Set<string>>(() => new Set());
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const visible = normalized.filter((item) => !hidden.has(item.id));
    const xEntries = useMemo(
      () => uniqueXEntries(visible, xScale === "time"),
      [visible, xScale],
    );
    const yValues = visible.flatMap((item) =>
      item.points.map((point) => point.y).filter(isFiniteValue),
    );
    const margin = { top: 12, right: 14, bottom: 30, left: 42 };
    const innerWidth = Math.max(width - margin.left - margin.right, 0);
    const innerHeight = Math.max(height - margin.top - margin.bottom, 0);
    const domain = extent(yValues);
    let domainMin = domain[0] ?? 0;
    let domainMax = domain[1] ?? 1;
    if (area) domainMin = Math.min(domainMin, 0);
    if (domainMin === domainMax) domainMax = domainMin + 1;
    const y = scaleLinear().domain([domainMin, domainMax]).nice().range([innerHeight, 0]);
    const timeScale = scaleTime()
      .domain([
        new Date(xEntries[0]?.timestamp ?? 0),
        new Date(xEntries.at(-1)?.timestamp ?? 1),
      ])
      .range([0, innerWidth]);
    const categoryScale = scalePoint<string>()
      .domain(xEntries.map((entry) => entry.key))
      .range([0, innerWidth])
      .padding(0.2);
    const xPosition = (entry: XEntry) =>
      xScale === "time"
        ? timeScale(new Date(entry.timestamp))
        : (categoryScale(entry.key) ?? 0);
    const xPositions = xEntries.map(xPosition);
    const fallbackFormatX = (value: ChartXValue) => {
      if (value instanceof Date)
        return formatDate(value, { month: "short", day: "numeric" });
      if (typeof value === "number" && xScale === "time") {
        return formatDate(value, { month: "short", day: "numeric" });
      }
      return String(value);
    };
    const valueFormatter = (value: number, point?: ChartPoint) =>
      formatValue?.(value, point) ?? formatNumber(value, { maximumFractionDigits: 2 });
    const yTicks = y.ticks(Math.max(2, Math.min(5, Math.floor(innerHeight / 44))));
    const rawXTicks =
      xScale === "time"
        ? timeScale.ticks(Math.max(2, Math.min(6, Math.floor(innerWidth / 92))))
        : xEntries
            .filter((_, index) => {
              const stride = Math.max(
                1,
                Math.ceil(xEntries.length / Math.max(2, Math.floor(innerWidth / 92))),
              );
              return index % stride === 0;
            })
            .map((entry) => entry.x);
    const hasData = xEntries.length > 0 && yValues.length > 0;
    const drawSeries = visible.map((item) => {
      const byKey = new Map(item.points.map((point) => [xKey(point.x), point]));
      const drawPoints: DrawPoint[] = xEntries.map((entry, index) => {
        const point = byKey.get(entry.key);
        return {
          px: xPositions[index],
          py: isFiniteValue(point?.y ?? null) ? y(point!.y as number) : null,
          point: point ?? { x: entry.x, y: null },
        };
      });
      return {
        ...item,
        byKey,
        drawPoints,
      };
    });
    const lineGenerator = lineShape<DrawPoint>()
      .defined((point) => point.py !== null)
      .x((point) => point.px)
      .y((point) => point.py ?? 0);
    const areaGenerator = areaShape<DrawPoint>()
      .defined((point) => point.py !== null)
      .x((point) => point.px)
      .y0(innerHeight)
      .y1((point) => point.py ?? 0);
    const active = activeIndex !== null ? xEntries[activeIndex] : undefined;
    const handlePointerMove = (event: PointerEvent<SVGRectElement>) => {
      if (xPositions.length === 0) return;
      const rect = event.currentTarget.getBoundingClientRect();
      setActiveIndex(nearestIndex(xPositions, event.clientX - rect.left));
    };
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (xEntries.length === 0) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const current = activeIndex ?? 0;
        const delta = event.key === "ArrowRight" ? 1 : -1;
        setActiveIndex(Math.min(Math.max(current + delta, 0), xEntries.length - 1));
      }
      if (event.key === "Escape") setActiveIndex(null);
    };

    return (
      <div
        ref={chartRef}
        className={cn("mf-chart", "mf-line-chart", className)}
        style={style}
        {...props}
      >
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Interactive charts expose keyboard navigation across data points. */}
        <div
          className="mf-chart__plot"
          style={{ height }}
          role="application"
          aria-label={ariaLabel}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users navigate the chart with arrow keys.
          tabIndex={hasData ? 0 : undefined}
          onKeyDown={handleKeyDown}
          onBlur={() => setActiveIndex(null)}
        >
          {loading ? (
            <ChartLoading height={height} />
          ) : !hasData ? (
            <ChartEmpty height={height} message={emptyMessage ?? messages.charts.empty} />
          ) : width > 0 ? (
            <>
              <svg
                width={width}
                height={height}
                className="mf-chart__svg"
                aria-hidden="true"
              >
                <g transform={`translate(${margin.left},${margin.top})`}>
                  {yTicks.map((tick) => (
                    <g key={tick} transform={`translate(0,${y(tick)})`}>
                      <line className="mf-chart__grid-line" x1={0} x2={innerWidth} />
                      <text
                        className="mf-chart__axis-label"
                        x={-8}
                        dy="0.32em"
                        textAnchor="end"
                      >
                        {valueFormatter(tick)}
                      </text>
                    </g>
                  ))}
                  <line
                    className="mf-chart__axis-line"
                    x1={0}
                    x2={0}
                    y1={0}
                    y2={innerHeight}
                  />
                  {rawXTicks.map((tick, tickIndex) => {
                    let px = 0;
                    let label = "";
                    let point: ChartPoint | undefined;
                    if (xScale === "time" && tick instanceof Date) {
                      px = timeScale(tick);
                      label = formatDate(tick, { month: "short", day: "numeric" });
                    } else {
                      const entry = xEntries.find(
                        (candidate) => xKey(candidate.x) === xKey(tick),
                      );
                      if (!entry) return null;
                      px = xPosition(entry);
                      point = drawSeries[0]?.byKey.get(entry.key);
                      label = truncateLabel(
                        chartDataLabel(entry.x, point, formatX, fallbackFormatX),
                        12,
                      );
                    }
                    return (
                      <text
                        key={`${String(tick)}-${tickIndex}`}
                        className="mf-chart__axis-label"
                        x={px}
                        y={innerHeight + 20}
                        textAnchor="middle"
                      >
                        {label}
                      </text>
                    );
                  })}
                  {drawSeries.map((item) => (
                    <g key={item.id} style={seriesStyle(item.index, item.semanticTone)}>
                      {area ? (
                        <path
                          className="mf-chart__area"
                          d={areaGenerator(item.drawPoints) ?? undefined}
                        />
                      ) : null}
                      <path
                        className="mf-chart__line"
                        d={lineGenerator(item.drawPoints) ?? undefined}
                      />
                      {item.drawPoints.map((point, pointIndex) =>
                        point.py !== null ? (
                          <circle
                            key={pointIndex}
                            className="mf-chart__point"
                            cx={point.px}
                            cy={point.py}
                            r={activeIndex === pointIndex ? 3.2 : 2}
                          />
                        ) : null,
                      )}
                    </g>
                  ))}
                  {active ? (
                    <line
                      className="mf-chart__crosshair"
                      x1={xPositions[activeIndex!]}
                      x2={xPositions[activeIndex!]}
                      y1={0}
                      y2={innerHeight}
                    />
                  ) : null}
                  <rect
                    className="mf-chart__hit-area"
                    width={innerWidth}
                    height={innerHeight}
                    onPointerMove={handlePointerMove}
                    onPointerLeave={() => setActiveIndex(null)}
                  />
                </g>
              </svg>
              {active ? (
                <ChartTooltip x={margin.left + xPositions[activeIndex!]} width={width}>
                  <strong>
                    {chartDataLabel(
                      active.x,
                      drawSeries[0]?.byKey.get(active.key),
                      formatX,
                      fallbackFormatX,
                    )}
                  </strong>
                  {drawSeries.map((item) => {
                    const point = item.byKey.get(active.key);
                    return (
                      <ChartTooltipRow
                        key={item.id}
                        color={seriesColor(item.index, item.semanticTone)}
                        label={item.label}
                        value={
                          isFiniteValue(point?.y ?? null)
                            ? valueFormatter(point!.y as number, point)
                            : "—"
                        }
                      />
                    );
                  })}
                </ChartTooltip>
              ) : null}
            </>
          ) : null}
        </div>
        {showLegend && normalized.length > 1 ? (
          <ChartSeriesLegend
            series={normalized}
            hidden={hidden}
            onToggle={(id) =>
              setHidden((current) => {
                const next = new Set(current);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              })
            }
          />
        ) : null}
        <ChartDataTable
          label={ariaLabel}
          series={normalized}
          formatValue={formatValue}
          formatX={formatX}
        />
      </div>
    );
  },
);
LineChart.displayName = "LineChart";

export const BarChart = forwardRef<HTMLDivElement, BarChartProps>(
  (
    {
      series,
      height = DEFAULT_CHART_HEIGHT,
      orientation = "vertical",
      grouping = "grouped",
      showLegend = true,
      loading = false,
      emptyMessage,
      "aria-label": ariaLabel,
      formatValue,
      formatX,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const { messages, formatNumber } = useLocale();
    const { ref: chartRef, width } = useChartDimensions(ref);
    const normalized = useMemo(() => normalizedSeries(series), [series]);
    const [hidden, setHidden] = useState<Set<string>>(() => new Set());
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const visible = normalized.filter((item) => !hidden.has(item.id));
    const categories = useMemo(() => uniqueXEntries(visible, false), [visible]);
    const values = visible.flatMap((item) =>
      item.points.map((point) => point.y).filter(isFiniteValue),
    );
    const valueDomain = extent(values);
    const domainMin = Math.min(valueDomain[0] ?? 0, 0);
    const domainMax = Math.max(valueDomain[1] ?? 1, 0);
    const safeMax = domainMin === domainMax ? domainMin + 1 : domainMax;
    const margin =
      orientation === "horizontal"
        ? { top: 12, right: 16, bottom: 28, left: 96 }
        : { top: 12, right: 16, bottom: 30, left: 42 };
    const innerWidth = Math.max(width - margin.left - margin.right, 0);
    const innerHeight = Math.max(height - margin.top - margin.bottom, 0);
    const valueScale = scaleLinear()
      .domain([domainMin, safeMax])
      .nice()
      .range(orientation === "horizontal" ? [0, innerWidth] : [innerHeight, 0]);
    const categoryScale = scaleBand<string>()
      .domain(categories.map((entry) => entry.key))
      .range(orientation === "horizontal" ? [0, innerHeight] : [0, innerWidth])
      .padding(0.2);
    const seriesScale = scaleBand<string>()
      .domain(visible.map((item) => item.id))
      .range([0, categoryScale.bandwidth()])
      .padding(grouping === "grouped" ? 0.12 : 0);
    const valueFormatter = (value: number, point?: ChartPoint) =>
      formatValue?.(value, point) ?? formatNumber(value, { maximumFractionDigits: 2 });
    const hasData = categories.length > 0 && values.length > 0;
    const categoryPositions = categories.map(
      (entry) => (categoryScale(entry.key) ?? 0) + categoryScale.bandwidth() / 2,
    );
    const pointMaps = new Map(
      visible.map((item) => [
        item.id,
        new Map(item.points.map((point) => [xKey(point.x), point])),
      ]),
    );
    const positiveBase = new Map<string, number>();
    const negativeBase = new Map<string, number>();
    const active = activeIndex !== null ? categories[activeIndex] : undefined;
    const valueTicks = valueScale.ticks(Math.max(2, Math.min(5, 5)));
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (categories.length === 0) return;
      if (
        event.key === "ArrowRight" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowUp"
      ) {
        event.preventDefault();
        const current = activeIndex ?? 0;
        const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
        setActiveIndex(
          Math.min(Math.max(current + (forward ? 1 : -1), 0), categories.length - 1),
        );
      }
      if (event.key === "Escape") setActiveIndex(null);
    };

    return (
      <div
        ref={chartRef}
        className={cn("mf-chart", "mf-bar-chart", className)}
        style={style}
        {...props}
      >
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Interactive charts expose keyboard navigation across categories. */}
        <div
          className="mf-chart__plot"
          style={{ height }}
          role="application"
          aria-label={ariaLabel}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users navigate the chart with arrow keys.
          tabIndex={hasData ? 0 : undefined}
          onKeyDown={handleKeyDown}
          onBlur={() => setActiveIndex(null)}
        >
          {loading ? (
            <ChartLoading height={height} />
          ) : !hasData ? (
            <ChartEmpty height={height} message={emptyMessage ?? messages.charts.empty} />
          ) : width > 0 ? (
            <>
              <svg
                width={width}
                height={height}
                className="mf-chart__svg"
                aria-hidden="true"
              >
                <g transform={`translate(${margin.left},${margin.top})`}>
                  {valueTicks.map((tick) => (
                    <g
                      key={tick}
                      transform={
                        orientation === "horizontal"
                          ? `translate(${valueScale(tick)},0)`
                          : `translate(0,${valueScale(tick)})`
                      }
                    >
                      <line
                        className="mf-chart__grid-line"
                        x1={orientation === "horizontal" ? 0 : 0}
                        x2={orientation === "horizontal" ? 0 : innerWidth}
                        y1={orientation === "horizontal" ? 0 : 0}
                        y2={orientation === "horizontal" ? innerHeight : 0}
                      />
                      <text
                        className="mf-chart__axis-label"
                        x={orientation === "horizontal" ? 0 : -8}
                        y={orientation === "horizontal" ? innerHeight + 20 : 0}
                        dy={orientation === "horizontal" ? undefined : "0.32em"}
                        textAnchor={orientation === "horizontal" ? "middle" : "end"}
                      >
                        {valueFormatter(tick)}
                      </text>
                    </g>
                  ))}
                  {categories.map((entry, index) => {
                    const labelPoint = pointMaps.get(visible[0]?.id)?.get(entry.key);
                    const label = truncateLabel(
                      chartDataLabel(entry.x, labelPoint, formatX, String),
                      orientation === "horizontal" ? 12 : 10,
                    );
                    if (orientation === "horizontal") {
                      return (
                        <text
                          key={entry.key}
                          className="mf-chart__axis-label"
                          x={-10}
                          y={
                            (categoryScale(entry.key) ?? 0) +
                            categoryScale.bandwidth() / 2
                          }
                          dy="0.32em"
                          textAnchor="end"
                          data-active={activeIndex === index || undefined}
                        >
                          {label}
                        </text>
                      );
                    }
                    return (
                      <text
                        key={entry.key}
                        className="mf-chart__axis-label"
                        x={
                          (categoryScale(entry.key) ?? 0) + categoryScale.bandwidth() / 2
                        }
                        y={innerHeight + 20}
                        textAnchor="middle"
                        data-active={activeIndex === index || undefined}
                      >
                        {label}
                      </text>
                    );
                  })}
                  {visible.map((item) => {
                    return (
                      <g key={item.id} style={seriesStyle(item.index, item.semanticTone)}>
                        {categories.map((entry) => {
                          const point = pointMaps.get(item.id)?.get(entry.key);
                          const value = isFiniteValue(point?.y ?? null)
                            ? (point!.y as number)
                            : 0;
                          if (orientation === "horizontal") {
                            const categoryStart = categoryScale(entry.key) ?? 0;
                            const start =
                              grouping === "stacked"
                                ? value >= 0
                                  ? (positiveBase.get(entry.key) ?? 0)
                                  : (negativeBase.get(entry.key) ?? 0)
                                : 0;
                            const end = start + value;
                            if (grouping === "stacked") {
                              const targets = value >= 0 ? positiveBase : negativeBase;
                              targets.set(entry.key, end);
                            }
                            const x0 = valueScale(Math.min(start, end));
                            const x1 = valueScale(Math.max(start, end));
                            return (
                              <rect
                                key={entry.key}
                                className="mf-chart__bar"
                                x={
                                  grouping === "grouped"
                                    ? valueScale(Math.min(0, value))
                                    : x0
                                }
                                y={
                                  grouping === "grouped"
                                    ? categoryStart + (seriesScale(item.id) ?? 0)
                                    : categoryStart
                                }
                                width={
                                  grouping === "grouped"
                                    ? Math.abs(valueScale(value) - valueScale(0))
                                    : x1 - x0
                                }
                                height={
                                  grouping === "grouped"
                                    ? seriesScale.bandwidth()
                                    : categoryScale.bandwidth()
                                }
                                opacity={
                                  activeIndex === null ||
                                  activeIndex === categories.indexOf(entry)
                                    ? 1
                                    : 0.42
                                }
                              />
                            );
                          }
                          const categoryStart = categoryScale(entry.key) ?? 0;
                          const start =
                            grouping === "stacked"
                              ? value >= 0
                                ? (positiveBase.get(entry.key) ?? 0)
                                : (negativeBase.get(entry.key) ?? 0)
                              : 0;
                          const end = start + value;
                          if (grouping === "stacked") {
                            const targets = value >= 0 ? positiveBase : negativeBase;
                            targets.set(entry.key, end);
                          }
                          const y0 = valueScale(Math.max(start, end));
                          const y1 = valueScale(Math.min(start, end));
                          return (
                            <rect
                              key={entry.key}
                              className="mf-chart__bar"
                              x={
                                grouping === "grouped"
                                  ? categoryStart + (seriesScale(item.id) ?? 0)
                                  : categoryStart
                              }
                              y={
                                grouping === "grouped"
                                  ? Math.min(valueScale(value), valueScale(0))
                                  : y0
                              }
                              width={
                                grouping === "grouped"
                                  ? seriesScale.bandwidth()
                                  : categoryScale.bandwidth()
                              }
                              height={
                                grouping === "grouped"
                                  ? Math.abs(valueScale(value) - valueScale(0))
                                  : y1 - y0
                              }
                              opacity={
                                activeIndex === null ||
                                activeIndex === categories.indexOf(entry)
                                  ? 1
                                  : 0.42
                              }
                            />
                          );
                        })}
                      </g>
                    );
                  })}
                  <rect
                    className="mf-chart__hit-area"
                    width={innerWidth}
                    height={innerHeight}
                    onPointerMove={(event) => {
                      const rect = event.currentTarget.getBoundingClientRect();
                      const coordinate =
                        orientation === "horizontal"
                          ? event.clientY - rect.top
                          : event.clientX - rect.left;
                      setActiveIndex(nearestIndex(categoryPositions, coordinate));
                    }}
                    onPointerLeave={() => setActiveIndex(null)}
                  />
                </g>
              </svg>
              {active ? (
                <ChartTooltip
                  x={
                    orientation === "horizontal"
                      ? margin.left + innerWidth * 0.55
                      : margin.left + categoryPositions[activeIndex!]
                  }
                  width={width}
                >
                  <strong>
                    {chartDataLabel(
                      active.x,
                      pointMaps.get(visible[0]?.id)?.get(active.key),
                      formatX,
                      String,
                    )}
                  </strong>
                  {visible.map((item) => {
                    const point = pointMaps.get(item.id)?.get(active.key);
                    return (
                      <ChartTooltipRow
                        key={item.id}
                        color={seriesColor(item.index, item.semanticTone)}
                        label={item.label}
                        value={
                          isFiniteValue(point?.y ?? null)
                            ? valueFormatter(point!.y as number, point)
                            : "—"
                        }
                      />
                    );
                  })}
                </ChartTooltip>
              ) : null}
            </>
          ) : null}
        </div>
        {showLegend && normalized.length > 1 ? (
          <ChartSeriesLegend
            series={normalized}
            hidden={hidden}
            onToggle={(id) =>
              setHidden((current) => {
                const next = new Set(current);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              })
            }
          />
        ) : null}
        <ChartDataTable
          label={ariaLabel}
          series={normalized}
          formatValue={formatValue}
          formatX={formatX}
        />
      </div>
    );
  },
);
BarChart.displayName = "BarChart";

export const DonutChart = forwardRef<HTMLDivElement, DonutChartProps>(
  (
    {
      data,
      height = DEFAULT_CHART_HEIGHT,
      centerLabel,
      centerValue,
      maxSlices = 6,
      overflowLabel,
      showLegend = true,
      loading = false,
      emptyMessage,
      "aria-label": ariaLabel,
      formatValue,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const { messages, formatNumber } = useLocale();
    const { ref: chartRef, width } = useChartDimensions(ref);
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const positive = data.filter((item) => Number.isFinite(item.value) && item.value > 0);
    const normalized = useMemo(() => {
      if (positive.length <= maxSlices) return positive;
      const visible = positive.slice(0, Math.max(maxSlices - 1, 1));
      const rest = positive.slice(Math.max(maxSlices - 1, 1));
      return [
        ...visible,
        {
          id: "mf-chart-overflow",
          label: String(overflowLabel ?? messages.charts.other),
          value: sum(rest, (item) => item.value),
        },
      ];
    }, [messages.charts.other, maxSlices, overflowLabel, positive]);
    const total = sum(normalized, (item) => item.value);
    const valueFormatter = (value: number) =>
      formatValue?.(value) ?? formatNumber(value, { maximumFractionDigits: 2 });
    const hasData = normalized.length > 0 && total > 0;
    const radius = Math.max(Math.min(width, height) / 2 - 8, 0);
    const innerRadius = radius * 0.62;
    const pieGenerator = pie<ChartSlice>()
      .sort(null)
      .value((item) => item.value);
    const arcs = pieGenerator(normalized);
    const arcGenerator = arc<(typeof arcs)[number]>()
      .innerRadius(innerRadius)
      .outerRadius(radius);
    const active = activeIndex !== null ? normalized[activeIndex] : undefined;

    return (
      <div
        ref={chartRef}
        className={cn("mf-chart", "mf-donut-chart", className)}
        style={style}
        aria-label={ariaLabel}
        {...props}
      >
        <div className="mf-chart__plot mf-donut-chart__plot" style={{ height }}>
          {loading ? (
            <ChartLoading height={height} />
          ) : !hasData ? (
            <ChartEmpty height={height} message={emptyMessage ?? messages.charts.empty} />
          ) : width > 0 ? (
            <svg
              width={width}
              height={height}
              className="mf-chart__svg"
              aria-hidden="true"
              onPointerLeave={() => setActiveIndex(null)}
            >
              <g transform={`translate(${width / 2},${height / 2})`}>
                {arcs.map((slice, index) => (
                  <path
                    key={slice.data.id ?? slice.data.label}
                    d={arcGenerator(slice) ?? undefined}
                    className="mf-chart__slice"
                    style={seriesStyle(index, slice.data.semanticTone)}
                    onPointerEnter={() => setActiveIndex(index)}
                    opacity={activeIndex === null || activeIndex === index ? 1 : 0.48}
                  />
                ))}
                <text className="mf-chart__donut-value" textAnchor="middle" dy="-0.05em">
                  {active
                    ? `${Math.round((active.value / total) * 1000) / 10}%`
                    : (centerValue ?? valueFormatter(total))}
                </text>
                <text className="mf-chart__donut-label" textAnchor="middle" dy="1.6em">
                  {active ? active.label : centerLabel}
                </text>
              </g>
            </svg>
          ) : null}
        </div>
        {showLegend ? (
          <div
            className="mf-chart__legend"
            role="group"
            aria-label={messages.charts.legend}
          >
            {normalized.map((item, index) => (
              <button
                type="button"
                key={item.id ?? item.label}
                className="mf-chart__legend-item"
                data-active={activeIndex === index || undefined}
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(null)}
                onPointerEnter={() => setActiveIndex(index)}
                onPointerLeave={() => setActiveIndex(null)}
              >
                <span
                  className="mf-chart__swatch"
                  style={seriesStyle(index, item.semanticTone)}
                />
                <span>{item.label}</span>
                <strong>{valueFormatter(item.value)}</strong>
              </button>
            ))}
          </div>
        ) : null}
        <div className="mf-visually-hidden">
          <table>
            <caption>{ariaLabel}</caption>
            <thead>
              <tr>
                <th scope="col">{messages.charts.labelColumn}</th>
                <th scope="col">{messages.charts.valueColumn}</th>
              </tr>
            </thead>
            <tbody>
              {normalized.map((item) => (
                <tr key={item.id ?? item.label}>
                  <th scope="row">{item.label}</th>
                  <td>{valueFormatter(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  },
);
DonutChart.displayName = "DonutChart";

export const RadialGauge = forwardRef<HTMLDivElement, RadialGaugeProps>(
  (
    {
      value,
      min = 0,
      max = 100,
      label,
      semanticTone,
      height = 180,
      loading = false,
      emptyMessage,
      "aria-label": ariaLabel,
      formatValue,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const { messages, formatNumber } = useLocale();
    const { ref: chartRef, width } = useChartDimensions(ref);
    const safeRange = max > min ? max - min : 1;
    const normalized = Math.min(Math.max(value, min), max);
    const progress = (normalized - min) / safeRange;
    const valueFormatter = (next: number) =>
      formatValue?.(next) ?? formatNumber(next, { maximumFractionDigits: 2 });
    const size = Math.max(Math.min(width, height) - 12, 0);
    const radius = size / 2;
    const gaugeArc = arc<{ startAngle: number; endAngle: number }>()
      .innerRadius(radius * 0.72)
      .outerRadius(radius)
      .cornerRadius(2);
    const startAngle = -Math.PI * 0.75;
    const endAngle = Math.PI * 0.75;
    const valueEnd = startAngle + (endAngle - startAngle) * progress;
    const hasData = Number.isFinite(value);

    return (
      <div
        ref={chartRef}
        className={cn("mf-chart", "mf-radial-gauge", className)}
        style={{ ...style, height }}
        role="img"
        aria-label={`${ariaLabel} ${valueFormatter(normalized)}`}
        {...props}
      >
        {loading ? (
          <ChartLoading height={height} />
        ) : !hasData ? (
          <ChartEmpty height={height} message={emptyMessage ?? messages.charts.empty} />
        ) : width > 0 ? (
          <svg width={width} height={height} className="mf-chart__svg" aria-hidden="true">
            <g transform={`translate(${width / 2},${height / 2})`}>
              <path
                className="mf-chart__gauge-track"
                d={
                  gaugeArc({
                    startAngle,
                    endAngle,
                  }) ?? undefined
                }
              />
              <path
                className="mf-chart__gauge-value"
                d={
                  gaugeArc({
                    startAngle,
                    endAngle: valueEnd,
                  }) ?? undefined
                }
                style={seriesStyle(0, semanticTone)}
              />
              <text
                className="mf-chart__gauge-value-label"
                textAnchor="middle"
                dy="-0.05em"
              >
                {valueFormatter(normalized)}
              </text>
              {label ? (
                <text className="mf-chart__gauge-label" textAnchor="middle" dy="1.5em">
                  {label}
                </text>
              ) : null}
            </g>
          </svg>
        ) : null}
      </div>
    );
  },
);
RadialGauge.displayName = "RadialGauge";

export type {
  BarChartProps,
  ChartCommonProps,
  ChartPoint,
  ChartSemanticTone,
  ChartSeries,
  ChartSlice,
  ChartValue,
  ChartXScale,
  ChartXValue,
  DonutChartProps,
  LineChartProps,
  RadialGaugeProps,
  SparklineProps,
} from "./chart-types";
