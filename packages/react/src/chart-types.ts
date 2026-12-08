import type { HTMLAttributes, ReactNode } from "react";

export type ChartValue = number | null;
export type ChartXValue = string | number | Date;
export type ChartSemanticTone = "success" | "warning" | "danger";
export type ChartXScale = "time" | "category";

export interface ChartPoint {
  id?: string;
  x: ChartXValue;
  y: ChartValue;
  label?: string;
}

export interface ChartSeries {
  id: string;
  label: string;
  points: ChartPoint[];
  semanticTone?: ChartSemanticTone;
}

export interface ChartSlice {
  id?: string;
  label: string;
  value: number;
  semanticTone?: ChartSemanticTone;
}

export interface ChartCommonProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  "aria-label": string;
  height?: number;
  loading?: boolean;
  emptyMessage?: ReactNode;
  formatValue?: (value: number, point?: ChartPoint) => string;
  formatX?: (value: ChartXValue, point?: ChartPoint) => string;
}

export interface SparklineProps extends Omit<ChartCommonProps, "formatX"> {
  values: ChartValue[];
  area?: boolean;
  showLast?: boolean;
  semanticTone?: ChartSemanticTone;
}

export interface LineChartProps extends ChartCommonProps {
  series: ChartSeries[];
  xScale?: ChartXScale;
  area?: boolean;
  showLegend?: boolean;
}

export interface BarChartProps extends ChartCommonProps {
  series: ChartSeries[];
  orientation?: "vertical" | "horizontal";
  grouping?: "grouped" | "stacked";
  showLegend?: boolean;
}

export interface DonutChartProps extends ChartCommonProps {
  data: ChartSlice[];
  centerLabel?: ReactNode;
  centerValue?: ReactNode;
  maxSlices?: number;
  overflowLabel?: ReactNode;
  showLegend?: boolean;
}

export interface RadialGaugeProps extends Omit<ChartCommonProps, "formatX"> {
  value: number;
  min?: number;
  max?: number;
  label?: ReactNode;
  semanticTone?: ChartSemanticTone;
}
